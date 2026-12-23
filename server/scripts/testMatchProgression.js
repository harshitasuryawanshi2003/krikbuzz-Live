import assert from "node:assert/strict";

import {
    createInnings,
    startSecondInnings,
    completeMatch,
    startNextCycle
} from "../services/matchService.js";

import {
    isInningsComplete
} from "../services/scoringEngine.js";

import { teams } from "../data/teams.js";

const team1 = teams[0];
const team2 = teams[1];

const match = {
    matchId: "demo",
    team1: team1.id,
    team2: team2.id,
    cycleId: 1,
    currentInnings: 1,
    totalOvers: 20,
    innings: [createInnings(1, team1, team2)],
    target: null,
    lastSeq: 248,
    status: "live",
    previousResult: null
};

// Simulate first innings completion
match.innings[0].runs = 175;
match.innings[0].wickets = 6;
match.innings[0].legalBalls = 120;

assert.equal(
    isInningsComplete(match, match.innings[0]),
    true
);

startSecondInnings(match, team1, team2);

assert.equal(match.target, 176);
assert.equal(match.currentInnings, 2);

console.log("Second innings initialized");
console.log("Target:", match.target);

// Simulate successful chase
match.innings[1].runs = 176;
match.innings[1].wickets = 4;
match.innings[1].legalBalls = 108;

assert.equal(
    isInningsComplete(match, match.innings[1]),
    true
);

completeMatch(match, team1, team2);

assert.equal(match.status, "completed");
assert.equal(match.previousResult.winner, "AUS");

console.log(match.previousResult.message);

// Start next match
startNextCycle(match, team1, team2);

assert.equal(match.cycleId, 2);
assert.equal(match.lastSeq, 248);
assert.equal(match.innings[0].runs, 0);
assert.equal(match.status, "live");

console.log("New cycle:", match.cycleId);
console.log("Sequence:", match.lastSeq);

console.log("All assertions passed");