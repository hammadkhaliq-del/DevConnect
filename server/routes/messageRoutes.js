import express from "express";
import {
    getConversations,
    getPrompts,
    getThread,
    sendMessage,
    clearThread,
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/conversations", getConversations);
router.get("/prompts/:userId", getPrompts);
router.get("/:userId", getThread);
router.post("/:userId", sendMessage);
router.delete("/:userId", clearThread);

export default router;
