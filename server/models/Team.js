import mongoose from "mongoose";

const playerSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true,
            trim: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        }
    },
    { _id: false }
);

const teamSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        players: {
            type: [playerSchema],
            required: true,
            validate: {
                validator: function (players) {
                    return players.length === 11 &&
                        new Set(players.map(p => p.id)).size === 11;
                },
                message: "A team must have 11 unique players"
            }
        },
        bowlers: {
            type: [String],
            required: true,
            validate: {
                validator: function (bowlers) {
                    return new Set(bowlers).size === bowlers.length &&
                        bowlers.length >= 5 &&
                        bowlers.every(id =>
                            this.players.some(player => player.id === id)
                        );
                },
                message: "A team must have at least 5 unique bowlers from its players"
            }
        }
    },
    { timestamps: true }
);

const Team = mongoose.model("Team", teamSchema);

export default Team;