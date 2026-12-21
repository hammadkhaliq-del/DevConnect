import express from "express";
import {
    getProjects,
    createProject,
    getProjectById,
    updateProject,
    deleteProject,
    removeMember,
    applyToProject,
    addMilestone,
    updateMilestone,
    deleteMilestone,
} from "../controllers/projectController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProjects);
router.post("/", protect, createProject);
router.get("/:id", getProjectById);
router.put("/:id", protect, updateProject);
router.delete("/:id", protect, deleteProject);
router.delete("/:id/members/:memberId", protect, removeMember);
router.post("/:id/milestones", protect, addMilestone);
router.patch("/:id/milestones/:milestoneId", protect, updateMilestone);
router.delete("/:id/milestones/:milestoneId", protect, deleteMilestone);
router.post("/:id/apply", protect, applyToProject);

export default router;
