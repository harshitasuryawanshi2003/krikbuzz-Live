import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import Team from "../models/Team.js";

import { formatBall } from "../utils/formatBall.js";
import { simulateBall } from "../services/simulatorService.js";

export const getMatches = async (req, res) => {
    try {
        const matches = await Match.find().lean();
        const teams = await Team.find().lean();

        return res.status(200).json({
            matches,
            teams
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch matches"
        });
    }
};

export const getBalls = async (req, res) => {
    try {
        const { id } = req.params;

        const since = Number(req.query.since ?? 0);

        if (!Number.isSafeInteger(since) || since < 0) {
            return res.status(400).json({
                message: "Invalid sequence number"
            });
        }

        const match = await Match.findOne({
            matchId: id
        }).lean();

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const balls = await Ball.find({
            matchId: id,
            seq: {
                $gt: since,
                $lte: match.lastSeq
            }
        })
        .sort({ seq: 1 })
        .lean();

        return res.status(200).json({
            balls: balls.map(formatBall)
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Failed to fetch deliveries"
        });
    }
};

export const simulateMatch = async (req, res) => {

    try {

        const { id } = req.params;

        const match = await Match.findOne({
            matchId: id
        }).lean();

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const result = await simulateBall(id);

        if (!result) {
            return res.status(409).json({
                message: "Simulation already in progress. Try again."
            });
        }

        return res.status(200).json({
            message: "Delivery simulated successfully",
            ball: result.ball,
            match: result.match
        });

    } catch (error) {

        console.error(
            "Simulation error:",
            error.message
        );

        return res.status(500).json({
            message: "Failed to simulate delivery"
        });
    }
};