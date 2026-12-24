import mongoose from "mongoose";

import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import Team from "../models/Team.js";

import { generateDelivery } from "../utils/generateDelivery.js";
import { formatBall } from "../utils/formatBall.js";
import { broadcastToMatch } from "../websocket/socketHub.js";

import {
    applyDelivery,
    handleOverCompletion,
    isInningsComplete
} from "./scoringEngine.js";

import {
    startSecondInnings,
    completeMatch,
    startNextCycle
} from "./matchService.js";

export const simulateDelivery = async (matchId = "demo") => {

    const session = await mongoose.startSession();

    let result;

    try {

        await session.withTransaction(async () => {

            // 1. Fetch current match
            const match = await Match.findOne({
                matchId: matchId
            }).session(session);

            if (!match) {
                throw new Error("Match not found");
            }

            // 2. Fetch participating teams
            const team1 = await Team.findOne({
                id: match.team1
            }).session(session);

            const team2 = await Team.findOne({
                id: match.team2
            }).session(session);

            if (!team1 || !team2) {
                throw new Error("Teams not found");
            }

            // 3. Start new cycle if match completed
            if (match.status === "completed") {
                startNextCycle(match, team1, team2);
            }

            // 4. Get current innings
            const innings =
                match.innings[match.currentInnings - 1];

            // 5. Capture details before delivery
            const batterId = innings.striker;
            const bowlerId = innings.currentBowler;

            const over = Math.floor(
                innings.legalBalls / 6
            );

            // 6. Generate and apply delivery
            const delivery = generateDelivery();

            const { overCompleted } =
                applyDelivery(innings, delivery);

            // 7. Increment sequence
            match.lastSeq++;

            // 8. Prepare ball document
            const ballData = {
                matchId: match.matchId,
                cycleId: match.cycleId,
                seq: match.lastSeq,
                innings: innings.number,
                over: over,

                batterId: batterId,
                bowlerId: bowlerId,

                ...delivery,

                score: innings.runs,
                wickets: innings.wickets,
                legalBalls: innings.legalBalls,

                commentary: null
            };

            // 9. Handle match progression
            if (isInningsComplete(match, innings)) {

                if (match.currentInnings === 1) {

                    startSecondInnings(
                        match,
                        team1,
                        team2
                    );

                } else {

                    completeMatch(
                        match,
                        team1,
                        team2
                    );
                }

            } else if (overCompleted) {

                handleOverCompletion(innings);
            }

            // 10. Save ball and match atomically
            const [savedBall] = await Ball.create(
                [ballData],
                { session: session }
            );

            await match.save({
                session: session
            });

            result = {
                ball: formatBall(savedBall),
                match: match.toObject()
            };

        });

        broadcastToMatch(matchId, {
            ...result.ball,
            match: result.match
        });
        
        return result;

    } finally {

        await session.endSession();
    }
};

let timer = null;
let isRunning = false;

export const simulateBall = async (matchId = "demo") => {

    if (isRunning) {
        return null;
    }

    isRunning = true;

    try {
        return await simulateDelivery(matchId);
    } finally {
        isRunning = false;
    }
};

export const startSimulator = (
    matchId = "demo",
    interval = 3000
) => {

    if (timer !== null) {
        console.log("Simulator already running");
        return;
    }

    const tick = async () => {

        try {

            const result = await simulateBall(matchId);

            if (!result) return;

            const { ball, match } = result;

            console.log(
                `[Cycle ${ball.cycleId}] ` +
                `Seq: ${ball.seq} | ` +
                `Innings: ${ball.innings} | ` +
                `Score: ${ball.score}/${ball.wickets} | ` +
                `Overs: ${ball.overs} | ` +
                `Runs: ${ball.totalRuns}`
            );

            if (match.status === "completed") {
                console.log(match.previousResult.message);
            }

        } catch (error) {

            console.error(
                "Simulation error:",
                error.message
            );

        }
    };

    timer = setInterval(tick, interval);

    console.log("Simulator started");

    tick();
};

export const stopSimulator = () => {

    if (timer !== null) {

        clearInterval(timer);

        timer = null;

        console.log("Simulator stopped");
    }
};