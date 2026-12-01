
const express = require("express");

const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

const {
  getMyProfile,
  getAllUsers,
  updateUser,
  deleteUser
} = require("../controllers/userController");

const { getPlayerDirectory } = require("../controllers/playerDirectoryController");

const router = express.Router();

// The Players Directory shows only usernames and aggregated gaming statistics.
// Register this route BEFORE authentication so visitors can browse it.
router.get("/players", getPlayerDirectory);

// All account-management and personal-profile routes require authentication.
router.use(authenticate);

// Get the authenticated user's own profile.
router.get("/me", getMyProfile);

// List all users - administrator only.
router.get("/", authorize("admin"), getAllUsers);

// Update a user - self or administrator.
router.patch("/:id", updateUser);

// Delete a user - self or administrator.
router.delete("/:id", deleteUser);

module.exports = router;
