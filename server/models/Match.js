import mongoose from "mongoose";

const battingStatsSchema = new mongoose.Schema(
    {
        playerId: {
            type: String,
            required: true
        },
        runs: {
            type: Number,
            default: 0
        },
        balls: {
            type: Number,
            default: 0
        },
        fours: {
            type: Number,
            default: 0
        },
        sixes: {
            type: Number,
            default: 0
        },
        isOut: {
            type: Boolean,
            default: false
        }
    },
    { _id: false }
);


const bowlingStatsSchema = new mongoose.Schema(
    {
        playerId: {
            type: String,
            required: true
        },
        legalBalls: {
            type: Number,
            default: 0
        },
        runsConceded: {
            type: Number,
            default: 0
        },
        wickets: {
            type: Number,
            default: 0
        }
    },
    { _id: false }
);

const inningsSchema = new mongoose.Schema(
    {
        number: {
            type: Number,
            required: true,
            enum: [1, 2]
        },
        battingTeam: {
            type: String,
            required: true
        },
        bowlingTeam: {
            type: String,
            required: true
        },
        runs: {
            type: Number,
            default: 0
        },
        wickets: {
            type: Number,
            default: 0
        },
        legalBalls: {
            type: Number,
            default: 0
        },
        extras: {
            wides: {
                type: Number,
                default: 0
            },
            noBalls: {
                type: Number,
                default: 0
            }
        },
        striker: {
            type: String,
            default: null
        },
        nonStriker: {
            type: String,
            default: null
        },
        currentBowler: {
            type: String,
            default: null
        },
        nextBatterIndex: {
            type: Number,
            default: 2
        },
        battingStats: {
            type: [battingStatsSchema],
            default: []
        },
        bowlingStats: {
            type: [bowlingStatsSchema],
            default: []
        },
        isCompleted: {
            type: Boolean,
            default: false
        }
    },
    { _id: false }
);

const resultSchema = new mongoose.Schema(
    {
        cycleId: Number,
        team1Score: String,
        team2Score: String,
        winner: {
            type: String,
            default: null
        },
        message: String,
        completedAt: Date
    },
    { _id: false }
);

const matchSchema = new mongoose.Schema(
    {
        matchId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        team1: {
            type: String,
            required: true
        },
        team2: {
            type: String,
            required: true
        },
        cycleId: {
            type: Number,
            default: 1
        },
        currentInnings: {
            type: Number,
            enum: [1, 2],
            default: 1
        },
        totalOvers: {
            type: Number,
            default: 20
        },
        innings: {
            type: [inningsSchema],
            default: []
        },
        target: {
            type: Number,
            default: null
        },
        lastSeq: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ["live", "completed"],
            default: "live"
        },
        previousResult: {
            type: resultSchema,
            default: null
        },
        predictionVersion: {
            type: Number,
            default: 0
        },
    },
    { timestamps: true }
);

const Match = mongoose.model("Match", matchSchema);

export default Match;