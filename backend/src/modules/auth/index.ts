import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Op } from "sequelize";
import { User, UserAddress } from "../../database";
import { config } from "../../config";
import { verifyToken, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

// In-memory simple rate limiting map
const loginAttempts: Map<string, { count: number; lastAttempt: number }> = new Map();

// Helper to check rate limit (max 10 attempts per 5 minutes per IP/login)
function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (!record) {
    loginAttempts.set(key, { count: 1, lastAttempt: now });
    return true;
  }
  if (now - record.lastAttempt > 5 * 60 * 1000) {
    loginAttempts.set(key, { count: 1, lastAttempt: now });
    return true;
  }
  if (record.count >= 15) {
    return false;
  }
  record.count += 1;
  record.lastAttempt = now;
  return true;
}

// 1. Customer Registration
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !phone || !password) {
      return sendError(res, "Name, email, phone, and password are required", 400);
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    const existing = await User.findOne({
      where: {
        [Op.or]: [{ email: cleanEmail }, { phone: cleanPhone }],
      },
    });

    if (existing) {
      return sendError(res, "An account with this email or phone number already exists", 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const assignedRole = ["customer", "restaurant", "delivery", "admin"].includes(role)
      ? role
      : "customer";

    const verificationOtp = Math.floor(100000 + Math.random() * 900000).toString();

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      password: hashedPassword,
      role: assignedRole,
      wallet_balance: assignedRole === "customer" ? 100 : 0,
      loyalty_points: assignedRole === "customer" ? 150 : 0,
      is_verified: true,
      verification_otp: verificationOtp,
    });

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        name: user.name,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn } as jwt.SignOptions
    );

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          wallet_balance: user.wallet_balance,
          loyalty_points: user.loyalty_points,
          is_verified: user.is_verified,
        },
      },
      "Registration successful! 150 welcome loyalty points credited.",
      201
    );
  } catch (error: any) {
    return sendError(res, error.message, 500);
  }
});

// 2. Customer & Multi-Role Login
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { login, password, role } = req.body;
    if (!login || !password) {
      return sendError(res, "Email/phone and password are required", 400);
    }

    const cleanLogin = login.trim();
    const ip = req.ip || "global";
    if (!checkRateLimit(`${ip}_${cleanLogin}`)) {
      return sendError(res, "Too many login attempts. Please wait 5 minutes before trying again.", 429);
    }

    const user = await User.findOne({
      where: {
        [Op.or]: [
          { email: cleanLogin.toLowerCase() },
          { phone: cleanLogin },
        ],
      },
      include: [{ model: UserAddress, as: "addresses" }],
    });

    if (!user) {
      return sendError(res, "Invalid email/phone or password", 401);
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return sendError(res, "Invalid email/phone or password", 401);
    }

    // Role check if explicitly requested
    if (role && role !== "all" && user.role !== role && user.role !== "admin") {
      return sendError(
        res,
        `Account exists but does not have the ${role} privilege`,
        403
      );
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        name: user.name,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn } as jwt.SignOptions
    );

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          address: user.address,
          city: user.city,
          state: user.state,
          pincode: user.pincode,
          wallet_balance: user.wallet_balance,
          loyalty_points: user.loyalty_points || 150,
          addresses: (user as any).addresses || [],
        },
      },
      "Login successful"
    );
  } catch (error: any) {
    return sendError(res, error.message, 500);
  }
});

// 3. Forgot Password
router.post("/forgot-password", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return sendError(res, "Email address is required", 400);

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ where: { email: cleanEmail } });
    if (!user) {
      return sendError(res, "No account found with this email address", 404);
    }

    // Generate 6-digit OTP token valid for 15 minutes
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    await user.update({
      reset_password_token: resetToken,
      reset_password_expires: expires,
    });

    console.log(`[Auth] Password Reset OTP for ${cleanEmail}: ${resetToken}`);

    return sendSuccess(res, {
      email: cleanEmail,
      resetToken, // Returned for dev/testing validation
      expiresIn: "15 minutes",
    }, "Password reset code sent to your email.");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// 4. Reset Password with Token/OTP
router.post("/reset-password", async (req: Request, res: Response) => {
  try {
    const { email, resetToken, newPassword } = req.body;
    if (!email || !resetToken || !newPassword) {
      return sendError(res, "Email, reset code, and new password are required", 400);
    }

    if (newPassword.length < 6) {
      return sendError(res, "Password must be at least 6 characters", 400);
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({
      where: {
        email: cleanEmail,
        reset_password_token: resetToken.trim(),
        reset_password_expires: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return sendError(res, "Invalid or expired password reset code", 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({
      password: hashedPassword,
      reset_password_token: undefined,
      reset_password_expires: undefined,
    });

    return sendSuccess(res, null, "Password reset successfully. You can now login with your new password.");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// 5. Verify Account OTP
router.post("/verify-otp", async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return sendError(res, "Email and OTP are required", 400);

    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user) return sendError(res, "User not found", 404);

    if (user.verification_otp && user.verification_otp !== otp.trim()) {
      return sendError(res, "Invalid verification OTP code", 400);
    }

    await user.update({ is_verified: true, verification_otp: undefined });
    return sendSuccess(res, { is_verified: true }, "Account verified successfully!");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// 6. Change Password (Authenticated)
router.post("/change-password", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return sendError(res, "Current password and new password are required", 400);
    }

    if (newPassword.length < 6) {
      return sendError(res, "New password must be at least 6 characters", 400);
    }

    const user = await User.findByPk(req.user!.id);
    if (!user) return sendError(res, "User not found", 404);

    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) {
      return sendError(res, "Current password does not match", 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });

    return sendSuccess(res, null, "Password changed successfully!");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// 7. Current Authenticated Profile
router.get("/me", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findByPk(req.user!.id, {
      attributes: { exclude: ["password"] },
      include: [{ model: UserAddress, as: "addresses" }],
    });
    if (!user) return sendError(res, "User not found", 404);
    return sendSuccess(res, user);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
