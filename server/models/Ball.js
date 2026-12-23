import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: true
        },
        cycleId: {
            type: Number,
            required: true
        },
        seq: {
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
            required: true
        },
        batterId: {
            type: String,
            required: true
        },
        bowlerId: {
            type: String,
            required: true
        },
        deliveryType: {
            type: String,
            enum: ["normal", "wide", "noBall"],
            default: "normal"
        },
        batRuns: {
            type: Number,
            default: 0,
            min: 0
        },
        extraRuns: {
            type: Number,
            default: 0,
            min: 0
        },
        completedRuns: {
            type: Number,
            default: 0,
            min: 0
        },
        isWicket: {
            type: Boolean,
            default: false
        },
        score: {
            type: Number,
            required: true
        },
        wickets: {
            type: Number,
            required: true
        },
        legalBalls: {
            type: Number,
            required: true
        },
        commentary: {
            type: String,
            default: null,
            maxlength: 160
        }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: false
        },
        versionKey: false
    }
);

ballSchema.index(
    { matchId: 1, seq: 1 },
    { unique: true }
);

ballSchema.index({
    matchId: 1,
    cycleId: 1,
    innings: 1,
    over: 1
});

const Ball = mongoose.model("Ball", ballSchema);

export default Ball;