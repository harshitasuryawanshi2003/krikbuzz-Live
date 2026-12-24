import express from "express";

import {getMatches,getBalls,simulateMatch} from "../controllers/matchController.js";

import {authenticate, isAdmin} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticate, getMatches);

router.get("/:id/balls", authenticate, getBalls);

router.post("/:id/simulate",authenticate, isAdmin, simulateMatch);

export default router;