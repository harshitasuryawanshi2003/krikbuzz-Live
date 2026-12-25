import Match from "../models/Match.js";
import Prediction from "../models/Prediction.js";
import User from "../models/User.js";

export const getLeaderboard = async (req, res) => {

    try {

        const { id } = req.params;

        // Find current match

        const match = await Match.findOne({
            matchId: id
        }).lean();

        if (!match) {

            return res.status(404).json({
                message: "Match not found"
            });

        }

        const leaderboard = await Prediction.aggregate([

            // Step 1: Filter scored predictions

            {
                $match: {

                    matchId: id,

                    cycleId: match.cycleId,

                    status: "scored"

                }
            },

            // Step 2: Group predictions by user

            {
                $group: {

                    _id: "$userId",

                    totalPoints: {
                        $sum: "$points"
                    },

                    totalPredictions: {
                        $sum: 1
                    },

                    correctPredictions: {

                        $sum: {

                            $cond: [

                                {
                                    $eq: [
                                        "$bucket",
                                        "$actualBucket"
                                    ]
                                },

                                1,

                                0
                            ]

                        }

                    }

                }
            },

            // Step 3: Sort by points

            {
                $sort: {

                    totalPoints: -1,

                    correctPredictions: -1,

                    _id: 1

                }
            },

            // Step 4: Fetch user details

            {
                $lookup: {

                    from: User.collection.name,

                    localField: "_id",

                    foreignField: "_id",

                    as: "user"

                }
            },

            // Step 5: Convert user array into object

            {
                $unwind: "$user"
            },

            // Step 6: Return required fields only

            {
                $project: {

                    _id: 0,

                    userId: "$_id",

                    name: "$user.name",

                    totalPoints: 1,

                    totalPredictions: 1,

                    correctPredictions: 1

                }
            }

        ]);

        // Assign rank to every user

        const rankedLeaderboard = leaderboard.map(
            (user, index) => ({

                rank: index + 1,

                ...user

            })
        );

        // Find logged-in user's ranking

        const myRank = rankedLeaderboard.find(

            user =>
                user.userId.toString() ===
                req.user._id.toString()

        ) || null;

        return res.status(200).json({

            matchId: id,

            cycleId: match.cycleId,

            leaderboard: rankedLeaderboard,

            myRank

        });

    } catch (error) {

        console.error(
            "Leaderboard error:",
            error.message
        );

        return res.status(500).json({
            message: "Failed to fetch leaderboard"
        });

    }
};