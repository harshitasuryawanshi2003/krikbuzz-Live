import express from "express";

import {getMatches,getBalls,simulateMatch} from "../controllers/matchController.js";

import {authenticate, isAdmin, isFan} from "../middleware/authMiddleware.js";
import { getMyPredictions, submitPrediction } from "../controllers/predictionController.js";
import { getLeaderboard } from "../controllers/leaderboardController.js";
import { getChatMessages, sendMessage } from "../controllers/chatController.js";
import { chatRateLimiter } from "../middleware/chatRateLimiter.js";
import { askQuestion } from "../controllers/askController.js";
import { askRateLimiter } from "../middleware/askRateLimiter.js";

const router = express.Router();

router.get("/", authenticate, getMatches);

router.get("/:id/balls", authenticate, getBalls);

router.post("/:id/simulate",authenticate, isAdmin, simulateMatch);

router.post("/:id/predictions",authenticate, isFan,submitPrediction);

router.get("/:id/predictions/me",authenticate, isFan, getMyPredictions);

router.get("/:id/leaderboard",authenticate, getLeaderboard);

// Fan Chat routes

router.post("/:id/chat", authenticate, isFan,chatRateLimiter,sendMessage);

router.get("/:id/chat",authenticate, getChatMessages);

router.post("/:id/ask",authenticate,askRateLimiter,askQuestion);

export default router;