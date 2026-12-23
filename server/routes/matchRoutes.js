import express from "express";

import {getMatches,getBalls} from "../controllers/matchController.js";

import {authenticate} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticate, getMatches);

router.get("/:id/balls", authenticate, getBalls);

export default router;