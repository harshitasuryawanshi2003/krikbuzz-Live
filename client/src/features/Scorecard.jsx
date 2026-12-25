import { useState } from "react";
import { useMatch } from "../context/MatchContext";

import {
    formatOvers,
    calculateStrikeRate,
    calculateEconomy,
    getPlayerName,
    getTeamName
} from "../utils/cricketUtils";

const Scorecard = () => {

    const { match, teams, loading, error } = useMatch();

    const [selection, setSelection] = useState(null);

    if (loading) {
        return (
            <p className="text-app-muted p-4">
                Loading scorecard...
            </p>
        );
    }

    if (error || !match) {
        return (
            <p className="text-app-danger p-4" role="alert">
                Scorecard unavailable.
            </p>
        );
    }

    // Follow current innings by default.
    // Reset selection automatically when a new match starts.

    const selectedInnings =
        selection?.cycleId === match.cycleId
            ? selection.innings
            : match.currentInnings;

    const innings = match.innings.find(
        item => item.number === selectedInnings
    ) || match.innings[match.currentInnings - 1];

    const battingPlayers = innings.battingStats.filter(
        player =>
            player.balls > 0 ||
            player.runs > 0 ||
            player.isOut ||
            player.playerId === innings.striker ||
            player.playerId === innings.nonStriker
    );

    const yetToBat = innings.battingStats.filter(
        player => !battingPlayers.some(
            item => item.playerId === player.playerId
        )
    );

    const bowlingPlayers = innings.bowlingStats.filter(
        player =>
            player.legalBalls > 0 ||
            player.runsConceded > 0 ||
            player.wickets > 0 ||
            player.playerId === innings.currentBowler
    );

    const extras =
        innings.extras.wides +
        innings.extras.noBalls;

    return (
        <section className="space-y-4">

            <h2 className="text-lg font-semibold py-2">
                Scorecard
            </h2>

            {/* Innings selection */}

            <div className="flex gap-2">

                {match.innings.map(item => (

                    <button
                        key={item.number}
                        onClick={() => setSelection({
                            cycleId: match.cycleId,
                            innings: item.number
                        })}
                        aria-pressed={
                            innings.number === item.number
                        }
                        className={`flex-1 rounded-lg p-3 text-sm font-medium transition-colors ${
                            innings.number === item.number
                                ? "bg-app-primary text-black"
                                : "bg-app-card text-app-muted"
                        }`}
                    >
                        {item.battingTeam}
                        {" · "}
                        {item.runs}/{item.wickets}
                    </button>

                ))}

            </div>

            {/* Batting scorecard */}

            <div className="bg-app-card rounded-xl overflow-hidden">

                <div className="p-4 border-b border-app-border">

                    <h3 className="font-semibold">
                        {getTeamName(
                            teams,
                            innings.battingTeam
                        )} Batting
                    </h3>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="text-app-muted text-xs bg-app-input">

                            <tr>
                                <th scope="col" className="text-left p-3">
                                    Batter
                                </th>

                                {["R", "B", "4s", "6s", "SR"].map(
                                    heading => (
                                        <th
                                            key={heading}
                                            scope="col"
                                            className="text-right p-2"
                                        >
                                            {heading}
                                        </th>
                                    )
                                )}
                            </tr>

                        </thead>

                        <tbody>

                            {battingPlayers.map(player => (

                                <tr
                                    key={player.playerId}
                                    className="border-b border-app-border"
                                >

                                    <td className="p-3 min-w-[125px]">

                                        <p className="font-medium">
                                            {getPlayerName(
                                                teams,
                                                player.playerId
                                            )}

                                            {!innings.isCompleted &&
                                             player.playerId === innings.striker && (
                                                <span className="text-app-primary ml-1">
                                                    *
                                                </span>
                                            )}
                                        </p>

                                        <p className={`text-xs mt-1 ${
                                            player.isOut
                                                ? "text-app-muted"
                                                : "text-app-primary"
                                        }`}>
                                            {player.isOut
                                                ? "Out"
                                                : "Not out"}
                                        </p>

                                    </td>

                                    <td className="text-right p-2 font-semibold">
                                        {player.runs}
                                    </td>

                                    <td className="text-right p-2">
                                        {player.balls}
                                    </td>

                                    <td className="text-right p-2">
                                        {player.fours}
                                    </td>

                                    <td className="text-right p-2">
                                        {player.sixes}
                                    </td>

                                    <td className="text-right p-2 text-app-muted">
                                        {calculateStrikeRate(
                                            player.runs,
                                            player.balls
                                        )}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {/* Extras */}

                <div className="flex justify-between gap-3 p-3 text-sm border-b border-app-border">

                    <span className="text-app-muted">
                        Extras
                    </span>

                    <span>
                        {extras}
                        {" (WD "}
                        {innings.extras.wides}
                        {", NB "}
                        {innings.extras.noBalls}
                        {")"}
                    </span>

                </div>

                {/* Total score */}

                <div className="flex justify-between p-3 font-semibold">

                    <span>Total</span>

                    <span>
                        {innings.runs}/{innings.wickets}
                        {" ("}
                        {formatOvers(innings.legalBalls)}
                        {")"}
                    </span>

                </div>

                {/* Players who haven't batted */}

                {yetToBat.length > 0 && (

                    <div className="p-3 border-t border-app-border">

                        <p className="text-xs text-app-muted mb-2">
                            {innings.isCompleted
                                ? "Did not bat"
                                : "Yet to bat"}
                        </p>

                        <p className="text-sm leading-relaxed">

                            {yetToBat.map(player =>
                                getPlayerName(
                                    teams,
                                    player.playerId
                                )
                            ).join(", ")}

                        </p>

                    </div>

                )}

            </div>

            {/* Bowling scorecard */}

            <div className="bg-app-card rounded-xl overflow-hidden">

                <div className="p-4 border-b border-app-border">

                    <h3 className="font-semibold">
                        {getTeamName(
                            teams,
                            innings.bowlingTeam
                        )} Bowling
                    </h3>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-app-input text-app-muted text-xs">

                            <tr>

                                <th scope="col" className="text-left p-3">
                                    Bowler
                                </th>

                                {["O", "R", "W", "Econ"].map(
                                    heading => (
                                        <th
                                            key={heading}
                                            scope="col"
                                            className="text-right p-2"
                                        >
                                            {heading}
                                        </th>
                                    )
                                )}

                            </tr>

                        </thead>

                        <tbody>

                            {bowlingPlayers.map(player => (

                                <tr
                                    key={player.playerId}
                                    className="border-b border-app-border"
                                >

                                    <td className="p-3 font-medium">

                                        {getPlayerName(
                                            teams,
                                            player.playerId
                                        )}

                                    </td>

                                    <td className="text-right p-2">
                                        {formatOvers(
                                            player.legalBalls
                                        )}
                                    </td>

                                    <td className="text-right p-2">
                                        {player.runsConceded}
                                    </td>

                                    <td className="text-right p-2 font-semibold">
                                        {player.wickets}
                                    </td>

                                    <td className="text-right p-2 text-app-muted">
                                        {calculateEconomy(
                                            player.runsConceded,
                                            player.legalBalls
                                        )}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

        </section>
    );
};

export default Scorecard;