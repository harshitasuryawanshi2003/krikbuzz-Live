import { Trophy } from "lucide-react";

import { useMatch } from "../context/MatchContext";

import {
    formatOvers,
    calculateRunRate,
    calculateStrikeRate,
    getTeamName,
    getPlayerName
} from "../utils/cricketUtils";

import BallIndicator from "./BallIndicator";

const Scoreboard = () => {

    const {
        match,
        teams,
        balls,
        loading,
        error,
        connectionStatus
    } = useMatch();

    if (loading) {
        return (
            <div className="bg-app-card rounded-xl p-5 mb-4">
                <p className="text-app-muted animate-pulse">
                    Loading match...
                </p>
            </div>
        );
    }

    if (error || !match) {
        return (
            <div
                className="bg-app-card rounded-xl p-5 mb-4"
                role="alert"
            >
                <p className="text-app-danger">
                    {error || "Match unavailable"}
                </p>
            </div>
        );
    }

    const innings =
        match.innings[match.currentInnings - 1];

    const firstInnings = match.innings[0];

    const battingTeam = getTeamName(
        teams,
        innings.battingTeam
    );

    const isSecondInnings = match.currentInnings === 2;

    const isCompleted = match.status === "completed";

    const ballsRemaining = Math.max(
        0,
        match.totalOvers * 6 - innings.legalBalls
    );

    const runsRequired = Math.max(
        0,
        (match.target ?? 0) - innings.runs
    );

    const currentRunRate = calculateRunRate(
        innings.runs,
        innings.legalBalls
    );

    const requiredRunRate = calculateRunRate(
        runsRequired,
        ballsRemaining
    );

    const striker = innings.battingStats.find(
        player => player.playerId === innings.striker
    );

    const nonStriker = innings.battingStats.find(
        player => player.playerId === innings.nonStriker
    );

    const bowler = innings.bowlingStats.find(
        player => player.playerId === innings.currentBowler
    );

    const inningsBalls = balls.filter(
        ball =>
            ball.cycleId === match.cycleId &&
            ball.innings === match.currentInnings &&
            ball.seq <= match.lastSeq
    );

    const latestBall = inningsBalls.at(-1);

    const currentOver = latestBall
        ? latestBall.over
        : Math.floor(innings.legalBalls / 6);

    const thisOverBalls = inningsBalls.filter(
        ball => ball.over === currentOver
    );

    const legalBallsThisOver = thisOverBalls.filter(
        ball => ball.isLegal
    ).length;

    const remainingSlots = Math.max(
        0,
        6 - legalBallsThisOver
    );

    const statusLabels = {
        live: "LIVE",
        connecting: "Connecting...",
        "catching-up": "Catching up...",
        disconnected: "Disconnected"
    };

    return (
        <div className="space-y-3 mb-4">

            {/* Main scoreboard */}

            <section className="bg-app-card rounded-xl p-4">

                <div className="flex items-center justify-between mb-3">

                    <div
                        className={`flex items-center gap-2 text-xs font-semibold ${
                            connectionStatus === "live"
                                ? "text-app-primary"
                                : "text-app-warning"
                        }`}
                        role="status"
                    >
                        <span className="w-2 h-2 rounded-full bg-current" />

                        {statusLabels[connectionStatus]}
                    </div>

                    <span className="text-xs text-app-muted">
                        T20 · Match #{match.cycleId}
                    </span>

                </div>

                <p className="text-sm text-app-muted mb-4">
                    {match.team1} vs {match.team2}
                    {" · "}
                    {isSecondInnings
                        ? "2nd Innings"
                        : "1st Innings"}
                </p>

                <div className="flex justify-between items-end gap-3">

                    <div>
                        <p className="font-medium mb-1">
                            {battingTeam}
                        </p>

                        <h2 className="text-4xl font-bold tabular-nums">
                            {innings.runs}/{innings.wickets}
                        </h2>

                        <p className="text-sm text-app-muted mt-1">
                            {formatOvers(innings.legalBalls)}
                            {" overs"}
                        </p>
                    </div>

                    {isSecondInnings && (
                        <div className="text-right">

                            <p className="text-sm text-app-muted">
                                {getTeamName(
                                    teams,
                                    firstInnings.battingTeam
                                )}
                            </p>

                            <p className="text-xl font-semibold">
                                {firstInnings.runs}/
                                {firstInnings.wickets}
                            </p>

                            <p className="text-xs text-app-muted">
                                {formatOvers(
                                    firstInnings.legalBalls
                                )} overs
                            </p>

                        </div>
                    )}

                </div>

                {/* Match situation */}

                <div className="bg-app-input rounded-lg p-3 mt-4 text-sm">

                    {isCompleted ? (
                        <p className="text-app-primary">
                            {match.previousResult?.message}
                        </p>
                    ) : isSecondInnings ? (
                        <p className="text-app-primary">
                            {battingTeam} need {runsRequired}
                            {" runs from "}
                            {ballsRemaining} balls
                        </p>
                    ) : (
                        <p className="text-app-muted">
                            {battingTeam} batting first
                        </p>
                    )}

                </div>

                {/* Run rates */}

                <div className="flex gap-8 mt-4">

                    <div>
                        <p className="text-xs text-app-muted">
                            Current run rate
                        </p>

                        <p className="text-lg font-semibold">
                            {currentRunRate}
                        </p>
                    </div>

                    {isSecondInnings && !isCompleted && (
                        <div>
                            <p className="text-xs text-app-muted">
                                Required run rate
                            </p>

                            <p className="text-lg font-semibold">
                                {ballsRemaining > 0
                                    ? requiredRunRate
                                    : "-"}
                            </p>
                        </div>
                    )}

                </div>

                {/* This over */}

                {!isCompleted && (
                    <div className="border-t border-app-border mt-4 pt-3">

                        <div className="flex items-center gap-3">

                            <p className="text-xs text-app-muted shrink-0">
                                This over
                            </p>

                            <div className="flex gap-1.5 flex-wrap">

                                {thisOverBalls.map(ball => (
                                    <BallIndicator
                                        key={ball.seq}
                                        ball={ball}
                                    />
                                ))}

                                {Array.from({
                                    length: remainingSlots
                                }).map((_, index) => (
                                    <BallIndicator
                                        key={`empty-${index}`}
                                    />
                                ))}

                            </div>

                        </div>

                    </div>
                )}

            </section>

            {/* Current players */}

            {!isCompleted && (
                <section className="bg-app-card rounded-xl p-4">

                    <div className="grid grid-cols-[1fr_70px_65px] gap-2 text-xs text-app-muted mb-3">
                        <span>Batter</span>
                        <span className="text-right">R (B)</span>
                        <span className="text-right">SR</span>
                    </div>

                    {[striker, nonStriker]
                        .filter(Boolean)
                        .map(player => (

                        <div
                            key={player.playerId}
                            className="grid grid-cols-[1fr_70px_65px] gap-2 items-center text-sm mb-3"
                        >

                            <span>
                                {getPlayerName(
                                    teams,
                                    player.playerId
                                )}

                                {player.playerId === innings.striker && (
                                    <span className="text-app-primary ml-1">
                                        *
                                    </span>
                                )}
                            </span>

                            <span className="text-right font-medium">
                                {player.runs} ({player.balls})
                            </span>

                            <span className="text-right text-app-muted">
                                {calculateStrikeRate(
                                    player.runs,
                                    player.balls
                                )}
                            </span>

                        </div>

                    ))}

                    <div className="border-t border-app-border pt-3 mt-3">

                        <div className="flex justify-between text-xs text-app-muted mb-2">
                            <span>Bowler</span>
                            <span>W-R (O)</span>
                        </div>

                        {bowler && (
                            <div className="flex justify-between text-sm">

                                <span>
                                    {getPlayerName(
                                        teams,
                                        bowler.playerId
                                    )}
                                </span>

                                <span className="font-medium">
                                    {bowler.wickets}-
                                    {bowler.runsConceded}
                                    {" ("}
                                    {formatOvers(bowler.legalBalls)}
                                    {")"}
                                </span>

                            </div>
                        )}

                    </div>

                </section>
            )}

            {/* Previous match result */}

            {match.previousResult && !isCompleted && (
                <section className="bg-app-card rounded-xl p-3 flex items-center gap-3">

                    <Trophy
                        size={20}
                        className="text-app-warning shrink-0"
                    />

                    <div>
                        <p className="text-xs text-app-muted">
                            Previous match
                        </p>

                        <p className="text-sm">
                            {match.previousResult.message}
                        </p>
                    </div>

                </section>
            )}

        </div>
    );
};

export default Scoreboard;