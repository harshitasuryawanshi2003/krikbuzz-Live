import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";

import { useMatch } from "../context/MatchContext";
import { useAuth } from "../context/AuthContext";

import {
    getLeaderboard
} from "../services/predictionService";

const Leaderboard = () => {

    const { user } = useAuth();

    const {
        match,
        predictionVersion,
        connectionStatus
    } = useMatch();

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const matchId = match?.matchId;

    const cycleId = match?.cycleId;

    useEffect(() => {

        if (!matchId) return;

        let isActive = true;

        const loadLeaderboard = async () => {

            try {

                setError("");

                const result = await getLeaderboard(
                    matchId
                );

                if (
                    isActive &&
                    result.cycleId === cycleId
                ) {

                    setData(result);

                }

            } catch (err) {

                if (isActive) {

                    setError(

                        err.response?.data?.message ||
                        "Failed to load leaderboard"

                    );

                }

            } finally {

                if (isActive) setLoading(false);

            }
        };

        loadLeaderboard();

        return () => {

            isActive = false;

        };

    }, [
        matchId,
        cycleId,
        predictionVersion,
        connectionStatus
    ]);

    if (!match || loading) {

        return (
            <p className="text-app-muted">
                Loading leaderboard...
            </p>
        );
    }

    if (error) {

        return (
            <p role="alert" className="text-app-danger">
                {error}
            </p>
        );
    }

    const currentData =
        data?.cycleId === cycleId ? data : null;

    const leaderboard =
        currentData?.leaderboard || [];

    const myRank = currentData?.myRank;

    const getRankLabel = (rank) => {

        if (rank === 1) return "🥇";

        if (rank === 2) return "🥈";

        if (rank === 3) return "🥉";

        return rank;
    };

    return (

        <section className="space-y-4">

            <div className="flex items-center
                justify-between">

                <h2 className="text-lg font-semibold
                    flex items-center gap-2">

                    <Trophy className="text-app-warning" />

                    Leaderboard

                </h2>

                <span className={`text-xs ${

                    connectionStatus === "live"

                        ? "text-app-primary"

                        : "text-app-warning"

                }`}>

                    {connectionStatus === "live"

                        ? "● LIVE"

                        : "Reconnecting..."}

                </span>

            </div>

            <p className="text-sm text-app-muted">

                Match #{cycleId} · Current match rankings

            </p>

            {/* Personal performance */}

            {user?.role === "fan" && (

                <div className="bg-app-card border
                    border-app-border rounded-xl p-4">

                    <p className="text-sm
                        text-app-muted mb-3">

                        Your performance

                    </p>

                    <div className="grid grid-cols-3
                        text-center gap-2">

                        <div>

                            <p className="text-xl font-bold">

                                {myRank
                                    ? `#${myRank.rank}`
                                    : "-"}

                            </p>

                            <p className="text-xs
                                text-app-muted">

                                Rank

                            </p>

                        </div>

                        <div>

                            <p className="text-xl font-bold
                                text-app-primary">

                                {myRank?.totalPoints || 0}

                            </p>

                            <p className="text-xs
                                text-app-muted">

                                Points

                            </p>

                        </div>

                        <div>

                            <p className="text-xl font-bold">

                                {myRank?.correctPredictions || 0}
                                /
                                {myRank?.totalPredictions || 0}

                            </p>

                            <p className="text-xs
                                text-app-muted">

                                Correct

                            </p>

                        </div>

                    </div>

                </div>

            )}

            {/* Rankings */}

            <div className="bg-app-card border
                border-app-border rounded-xl
                overflow-x-auto">

                {leaderboard.length === 0 ? (

                    <p className="p-6 text-center
                        text-app-muted">

                        Rankings will appear once
                        predictions are scored.

                    </p>

                ) : (

                    <table className="w-full text-sm">

                        <thead className="text-app-muted
                            border-b border-app-border">

                            <tr>

                                <th scope="col"
                                    className="p-3 text-left">
                                    Rank
                                </th>

                                <th scope="col"
                                    className="p-3 text-left">
                                    Fan
                                </th>

                                <th scope="col"
                                    className="p-3 text-right">
                                    Correct
                                </th>

                                <th scope="col"
                                    className="p-3 text-right">
                                    Points
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {leaderboard.map(item => (

                                <tr

                                    key={item.userId}

                                    className={`border-b
                                        border-app-border
                                        ${
                                            item.userId === user?.id
                                                ? "bg-emerald-950/50"
                                                : ""
                                        }`}

                                >

                                    <td className="p-3">

                                        {getRankLabel(item.rank)}

                                    </td>

                                    <td className="p-3">

                                        {item.name}

                                        {item.userId === user?.id && (

                                            <span className="text-xs
                                                text-app-primary">

                                                {" (You)"}

                                            </span>

                                        )}

                                    </td>

                                    <td className="p-3 text-right">

                                        {item.correctPredictions}
                                        /
                                        {item.totalPredictions}

                                    </td>

                                    <td className="p-3 text-right
                                        font-semibold
                                        text-app-primary">

                                        {item.totalPoints}

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                )}

            </div>

        </section>
    );
};

export default Leaderboard;