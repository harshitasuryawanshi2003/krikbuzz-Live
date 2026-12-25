import Ball from "../models/Ball.js";
import Prediction from "../models/Prediction.js";

import { getRunBucket, calculatePredictionPoints} from "../utils/predictionUtils.js";

export const getPredictionWindow = async (
    match,
    session = null
) => {

    if (match.status !== "live") {
        return null;
    }

    const innings =
        match.innings[match.currentInnings - 1];

    if (innings.isCompleted) {
        return null;
    }

    const currentOver = Math.floor(
        innings.legalBalls / 6
    );

    // Check whether the current over has started.
    // Even a wide or no-ball counts as its start.

    const overStarted = await Ball.exists({
        matchId: match.matchId,
        cycleId: match.cycleId,
        innings: innings.number,
        over: currentOver
    }).session(session);

    const targetOver = overStarted
        ? currentOver + 1
        : currentOver;

    // No prediction beyond the innings limit

    if (targetOver >= match.totalOvers) {
        return null;
    }

    return {
        cycleId: match.cycleId,
        innings: innings.number,
        over: targetOver
    };
};

export const scoreOverPredictions = async (
    matchId,
    cycleId,
    innings,
    over,
    session
) => {

    const filter = {
        matchId,
        cycleId,
        innings,
        over,
        status: "pending"
    };

    // Fetch pending predictions for this over

    const predictions = await Prediction.find(
        filter
    ).session(session);

    // No predictions to evaluate

    if (predictions.length === 0) {
        return 0;
    }

    // Fetch all deliveries of the completed over

    const balls = await Ball.find({
        matchId,
        cycleId,
        innings,
        over
    })
        .select("batRuns extraRuns")
        .session(session)
        .lean();

    // Calculate actual runs including extras

    let actualRuns = 0;

    for (const ball of balls) {

        actualRuns +=
            ball.batRuns + ball.extraRuns;
    }

    const actualBucket = getRunBucket(
        actualRuns
    );

    // Prepare prediction updates

    const operations = predictions.map(
        prediction => ({

            updateOne: {

                filter: {
                    _id: prediction._id,
                    status: "pending"
                },

                update: {

                    $set: {

                        actualRuns,

                        actualBucket,

                        points: calculatePredictionPoints(
                            prediction.bucket,
                            actualBucket
                        ),

                        status: "scored"

                    }

                }

            }

        })
    );

    // Update all predictions together

    const result = await Prediction.bulkWrite(
        operations,
        { session }
    );

    return result.modifiedCount;
};

export const cancelInningsPredictions = async (
    matchId,
    cycleId,
    innings,
    session
) => {

    const result = await Prediction.updateMany(

        {
            matchId,
            cycleId,
            innings,
            status: "pending"
        },

        {
            $set: {
                status: "cancelled",
                points: 0
            }
        },

        { session }

    );

    return result.modifiedCount;
};