import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    matchId: {
        type: String,
        required: true
    },

    cycleId: {
        type: Number,
        required: true
    },

    innings: {
        type: Number,
        enum: [1, 2],
        required: true
    },

    over: {
        type: Number,
        required: true,
        min: 0
    },

    bucket: {
        type: String,
        enum: ["0-5", "6-10", "11+"],
        required: true
    },

    actualRuns: {
        type: Number,
        default: null
    },

    actualBucket: {
        type: String,
        enum: ["0-5", "6-10", "11+"],
        default: null
    },

    points: {
        type: Number,
        default: 0
    },

    status: {
        type: String,
        enum: ["pending", "scored", "cancelled"],
        default: "pending"
    }

}, {
    timestamps: true
});


// One prediction per fan per over

predictionSchema.index({

    userId: 1,
    matchId: 1,
    cycleId: 1,
    innings: 1,
    over: 1

}, {
    unique: true
});


// Efficient lookup when an over completes

predictionSchema.index({

    matchId: 1,
    cycleId: 1,
    innings: 1,
    over: 1,
    status: 1

});

predictionSchema.index({
    matchId: 1,
    cycleId: 1,
    status: 1
});

const Prediction = mongoose.model(
    "Prediction",
    predictionSchema
);

export default Prediction;