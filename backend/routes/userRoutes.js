const express = require("express");

const {
  registerUser,
  loginUser,
  getAllUsers,
  deleteUser,
} = require("../controllers/userController");

const router = express.Router();

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get all users (Admin)
router.get("/", getAllUsers);

// Delete user (Admin)
router.delete("/:id", deleteUser);

module.exports = router;

