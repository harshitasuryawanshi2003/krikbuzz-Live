import Team from "../models/Team.js";
import Match from "../models/Match.js";

export const createInnings = (
    number,
    battingTeam,
    bowlingTeam
) => {
    return {
        number: number,
        battingTeam: battingTeam.id,
        bowlingTeam: bowlingTeam.id,

        runs: 0,
        wickets: 0,
        legalBalls: 0,

        extras: {
            wides: 0,
            noBalls: 0
        },

        striker: battingTeam.players[0].id,
        nonStriker: battingTeam.players[1].id,
        currentBowler: bowlingTeam.bowlers[0],

        nextBatterIndex: 2,

        battingStats: battingTeam.players.map(player => ({
            playerId: player.id,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            isOut: false
        })),

        bowlingStats: bowlingTeam.bowlers.map(playerId => ({
            playerId: playerId,
            legalBalls: 0,
            runsConceded: 0,
            wickets: 0
        })),

        isCompleted: false
    };
};

export const initializeMatch = async (
    matchId = "demo",
    team1Id = "IND",
    team2Id = "AUS"
) => {
    const existingMatch = await Match.findOne({
        matchId: matchId
    });

    if (existingMatch) {
        console.log(`Resuming match: ${matchId}`);
        return existingMatch;
    }

    const team1 = await Team.findOne({ id: team1Id });
    const team2 = await Team.findOne({ id: team2Id });

    if (!team1 || !team2) {
        throw new Error("Required teams not found");
    }

    if (team1.id === team2.id) {
        throw new Error("Participating teams must be different");
    }

    const firstInnings = createInnings(1, team1, team2);

    const match = await Match.create({
        matchId: matchId,
        team1: team1.id,
        team2: team2.id,
        cycleId: 1,
        currentInnings: 1,
        totalOvers: 20,
        innings: [firstInnings],
        target: null,
        lastSeq: 0,
        status: "live",
        previousResult: null
    });

    console.log(`Match initialized: ${matchId}`);

    return match;
};

export const startSecondInnings = (
    match,
    team1,
    team2
) => {

    const firstInnings = match.innings[0];

    firstInnings.isCompleted = true;

    match.target = firstInnings.runs + 1;

    const secondInnings = createInnings(
        2,
        team2,
        team1
    );

    match.innings.push(secondInnings);

    match.currentInnings = 2;

    return match;
};

export const completeMatch = (match, team1, team2) => {

    const firstInnings = match.innings[0];
    const secondInnings = match.innings[1];

    secondInnings.isCompleted = true;

    let winner = null;
    let message = "";

    if (secondInnings.runs > firstInnings.runs) {

        winner = team2.id;

        const wicketsRemaining =
            10 - secondInnings.wickets;

        message = `${team2.name} won by ${wicketsRemaining} wickets`;

    } else if (firstInnings.runs > secondInnings.runs) {

        winner = team1.id;

        const runDifference =
            firstInnings.runs - secondInnings.runs;

        message = `${team1.name} won by ${runDifference} runs`;

    } else {

        message = "Match tied";
    }

    match.status = "completed";

    match.previousResult = {
        cycleId: match.cycleId,

        team1Score:
            `${firstInnings.runs}/${firstInnings.wickets}`,

        team2Score:
            `${secondInnings.runs}/${secondInnings.wickets}`,

        winner: winner,

        message: message,

        completedAt: new Date()
    };

    return match;
};

export const startNextCycle = (match, team1, team2) => {

    if (match.status !== "completed") {
        throw new Error("Current match is not completed");
    }

    match.cycleId++;

    match.currentInnings = 1;

    match.target = null;

    match.status = "live";

    match.innings = [
        createInnings(1, team1, team2)
    ];

    return match;
};