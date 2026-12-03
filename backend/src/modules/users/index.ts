import { Router, Response } from "express";
import { User, UserAddress } from "../../database";
import { verifyToken, adminOnly, AuthenticatedRequest } from "../../middleware/auth";
import { sendSuccess, sendError } from "../../utils/response";

const router = Router();

// List all users
router.get("/", async (_req: any, res: Response) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
      include: [{ model: UserAddress, as: "addresses" }],
      order: [["id", "DESC"]],
    });
    return sendSuccess(res, users);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Get user addresses
router.get("/:id/addresses", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (req.user!.id !== Number(id) && req.user!.role !== "admin") {
      return sendError(res, "Unauthorized to view these addresses", 403);
    }
    const addresses = await UserAddress.findAll({
      where: { user_id: Number(id) },
      order: [
        ["is_default", "DESC"],
        ["id", "DESC"],
      ],
    });
    return sendSuccess(res, addresses);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Add user address
router.post("/:id/addresses", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (req.user!.id !== Number(id) && req.user!.role !== "admin") {
      return sendError(res, "Unauthorized to add address for this user", 403);
    }

    const { label = "Home", address_line, landmark, city = "Bengaluru", state = "Karnataka", pincode = "560038", lat, lng, is_default = false } = req.body;

    if (!address_line || !address_line.trim()) {
      return sendError(res, "Address line is required", 400);
    }

    if (is_default) {
      await UserAddress.update({ is_default: false }, { where: { user_id: Number(id) } });
    }

    // If first address, make it default automatically
    const existingCount = await UserAddress.count({ where: { user_id: Number(id) } });
    const shouldBeDefault = is_default || existingCount === 0;

    const address = await UserAddress.create({
      user_id: Number(id),
      label: label.trim(),
      address_line: address_line.trim(),
      landmark: landmark ? landmark.trim() : null,
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      lat: lat ? Number(lat) : 12.9716,
      lng: lng ? Number(lng) : 77.5946,
      is_default: shouldBeDefault,
    });

    return sendSuccess(res, address, "Delivery address saved successfully", 201);
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Set address as default
router.put("/:id/addresses/:addressId/default", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, addressId } = req.params;
    if (req.user!.id !== Number(id) && req.user!.role !== "admin") {
      return sendError(res, "Unauthorized", 403);
    }

    const target = await UserAddress.findOne({ where: { id: Number(addressId), user_id: Number(id) } });
    if (!target) return sendError(res, "Address not found", 404);

    await UserAddress.update({ is_default: false }, { where: { user_id: Number(id) } });
    await target.update({ is_default: true });

    return sendSuccess(res, target, "Default delivery address updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Delete user address
router.delete("/:id/addresses/:addressId", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, addressId } = req.params;
    if (req.user!.id !== Number(id) && req.user!.role !== "admin") {
      return sendError(res, "Unauthorized", 403);
    }

    const target = await UserAddress.findOne({ where: { id: Number(addressId), user_id: Number(id) } });
    if (!target) return sendError(res, "Address not found", 404);

    const wasDefault = target.is_default;
    await target.destroy();

    // If deleted address was default, promote the newest remaining address to default
    if (wasDefault) {
      const remaining = await UserAddress.findOne({
        where: { user_id: Number(id) },
        order: [["id", "DESC"]],
      });
      if (remaining) {
        await remaining.update({ is_default: true });
      }
    }

    return sendSuccess(res, null, "Address deleted successfully");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Update profile / address
router.put("/:id", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (req.user!.id !== Number(id) && req.user!.role !== "admin") {
      return sendError(res, "Unauthorized to update this user", 403);
    }

    const user = await User.findByPk(id as any);
    if (!user) return sendError(res, "User not found", 404);

    const { name, phone, address, city, state, pincode, avatar } = req.body;
    await user.update({
      name: name ?? user.name,
      phone: phone ?? user.phone,
      address: address ?? user.address,
      city: city ?? user.city,
      state: state ?? user.state,
      pincode: pincode ?? user.pincode,
      avatar: avatar ?? user.avatar,
    });

    return sendSuccess(res, user, "User updated successfully");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Top up user wallet
router.post("/:id/wallet/topup", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    const topup = Number(amount);
    if (isNaN(topup) || topup <= 0) {
      return sendError(res, "Valid positive amount required", 400);
    }

    const user = await User.findByPk(id as any);
    if (!user) return sendError(res, "User not found", 404);

    const currentBal = Number(user.wallet_balance || 0);
    await user.update({ wallet_balance: currentBal + topup });

    return sendSuccess(res, { wallet_balance: user.wallet_balance }, "Wallet balance updated");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

// Delete user (Admin only)
router.delete("/:id", verifyToken, adminOnly, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id as any);
    if (!user) return sendError(res, "User not found", 404);

    await user.destroy();
    return sendSuccess(res, null, "User deleted successfully");
  } catch (err: any) {
    return sendError(res, err.message, 500);
  }
});

export default router;
