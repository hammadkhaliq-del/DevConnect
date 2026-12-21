import express from "express";
import {
    getRequests,
    respondToRequest,
    withdrawRequest,
} from "../controllers/projectController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getRequests);
router.patch("/:requestId", protect, respondToRequest);
router.delete("/:requestId", protect, withdrawRequest);

export default router;
