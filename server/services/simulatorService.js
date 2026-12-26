import mongoose from "mongoose";

import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import Team from "../models/Team.js";

import { generateDelivery } from "../utils/generateDelivery.js";
import { formatBall } from "../utils/formatBall.js";
import { broadcastToMatch } from "../websocket/socketHub.js";
import { scoreOverPredictions, cancelInningsPredictions} from "./predictionService.js";
import { generateCommentary } from "./commentaryService.js";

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

const simulateDelivery = async (matchId = "demo") => {

    const session = await mongoose.startSession();

    let result;

    try {

        await session.withTransaction(async () => {

            const match = await Match.findOne({
                matchId
            }).session(session);

            if (!match) {
                throw new Error("Match not found");
            }

            const team1 = await Team.findOne({
                id: match.team1
            }).session(session);

            const team2 = await Team.findOne({
                id: match.team2
            }).session(session);

            if (!team1 || !team2) {
                throw new Error("Teams not found");
            }

            // Start a new match cycle if required

            if (match.status === "completed") {
                startNextCycle(match, team1, team2);
            }

            const innings =
                match.innings[match.currentInnings - 1];

            const batterId = innings.striker;

            const bowlerId = innings.currentBowler;

            const over = Math.floor(
                innings.legalBalls / 6
            );

            const delivery = generateDelivery();

            const { overCompleted } = applyDelivery(
                innings,
                delivery
            );

            match.lastSeq++;

            const ballData = {

                matchId: match.matchId,

                cycleId: match.cycleId,

                seq: match.lastSeq,

                innings: innings.number,

                over,

                batterId,

                bowlerId,

                ...delivery,

                score: innings.runs,

                wickets: innings.wickets,

                legalBalls: innings.legalBalls,

                commentary: null
            };

            // Check innings completion

            const inningsCompleted =
                isInningsComplete(match, innings);

            // Save the delivery BEFORE scoring predictions

            const [savedBall] = await Ball.create(
                [ballData],
                { session }
            );

            let scoredCount = 0;

            let cancelledCount = 0;

            // Evaluate predictions for completed over

            if (overCompleted) {

                scoredCount = await scoreOverPredictions(

                    match.matchId,

                    match.cycleId,

                    innings.number,

                    over,

                    session

                );
            }

            // Cancel remaining predictions if innings ends

            if (inningsCompleted) {

                cancelledCount =
                    await cancelInningsPredictions(

                        match.matchId,

                        match.cycleId,

                        innings.number,

                        session

                    );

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

            // Save updated match state

            await match.save({ session });

            result = {

                ball: formatBall(savedBall),

                match: match.toObject(),

                scoredCount,

                cancelledCount
            };

        });

        // Broadcast only after successful transaction

        broadcastToMatch(matchId, {

            ...result.ball,

            match: result.match

        });

        void generateCommentary(result.ball);

        // Notify clients that prediction data has changed

        if (
            result.scoredCount > 0 ||
            result.cancelledCount > 0
        ) {

            broadcastToMatch(matchId, {

                type: "predictions_updated",

                matchId,

                cycleId: result.ball.cycleId,

                innings: result.ball.innings,

                over: result.ball.over

            });

            console.log(

                `Predictions scored: ${result.scoredCount}, ` +

                `Cancelled: ${result.cancelledCount}`

            );
        }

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