import mongoose from "mongoose";

import Match from "../models/Match.js";
import Prediction from "../models/Prediction.js";

import {
    getPredictionWindow
} from "../services/predictionService.js";


export const submitPrediction = async (req, res) => {

    const { id } = req.params;

    const {
        innings,
        over,
        bucket,
        cycleId
    } = req.body;

    const validBuckets = [
        "0-5",
        "6-10",
        "11+"
    ];

    // Validate request body

    if (
        ![1, 2].includes(innings) ||
        !Number.isInteger(over) ||
        over < 0 ||
        !validBuckets.includes(bucket) ||
        (
            cycleId !== undefined &&
            (!Number.isInteger(cycleId) || cycleId < 1)
        )
    ) {
        return res.status(400).json({
            message: "Invalid prediction data"
        });
    }

    const session = await mongoose.startSession();

    try {

        let prediction;

        await session.withTransaction(async () => {

            const match = await Match.findOne({
                matchId: id
            }).session(session);

            if (!match) {
                const error = new Error("Match not found");
                error.statusCode = 404;
                throw error;
            }

            const window = await getPredictionWindow(
                match,
                session
            );

            // Validate prediction window

            if (
                !window ||
                window.innings !== innings ||
                window.over !== over ||
                (
                    cycleId !== undefined &&
                    cycleId !== window.cycleId
                )
            ) {
                const error = new Error(
                    "Prediction window is closed or invalid"
                );

                error.statusCode = 409;

                throw error;
            }

            // Check duplicate prediction

            const existingPrediction =
                await Prediction.findOne({

                    userId: req.user._id,
                    matchId: id,
                    cycleId: match.cycleId,
                    innings,
                    over

                }).session(session);

            if (existingPrediction) {

                const error = new Error(
                    "You have already predicted this over"
                );

                error.statusCode = 409;

                throw error;
            }

            // Update Match document to prevent race conditions
            // between simulator and prediction submission

            await Match.updateOne(
                { _id: match._id },
                { $inc: { predictionVersion: 1 } },
                { session }
            );

            // Save prediction

            const [savedPrediction] =
                await Prediction.create([{

                    userId: req.user._id,
                    matchId: id,
                    cycleId: match.cycleId,
                    innings,
                    over,
                    bucket

                }], { session });

            prediction = savedPrediction;

        });

        return res.status(201).json({

            message: "Prediction submitted successfully",
            prediction

        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already predicted this over"
            });
        }

        console.error(
            "Submit prediction error:",
            error.message
        );

        return res.status(
            error.statusCode || 500
        ).json({
            message: error.statusCode
                ? error.message
                : "Failed to submit prediction"
        });

    } finally {

        await session.endSession();

    }
};

export const getMyPredictions = async (req, res) => {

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

        const predictions = await Prediction.find({

            userId: req.user._id,
            matchId: id,
            cycleId: match.cycleId

        })
            .sort({
                innings: -1,
                over: -1
            })
            .lean();

        return res.status(200).json({

            cycleId: match.cycleId,
            predictions

        });

    } catch (error) {

        console.error(
            "Fetch predictions error:",
            error.message
        );

        return res.status(500).json({
            message: "Failed to fetch predictions"
        });

    }
};