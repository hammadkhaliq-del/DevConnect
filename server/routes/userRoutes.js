import express from "express";
import {
    getUsers,
    getUserById,
    updateProfile,
    toggleSavedProject,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getUsers);
router.put("/profile", protect, updateProfile);
router.post("/saved/:projectId", protect, toggleSavedProject);
router.get("/:id", getUserById);

export default router;
