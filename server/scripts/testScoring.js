import { createInnings } from "../services/matchService.js";
import { applyDelivery } from "../services/scoringEngine.js";
import { teams } from "../data/teams.js";

const innings = createInnings(1, teams[0], teams[1]);

const delivery = {
    deliveryType: "normal",
    batRuns: 1,
    extraRuns: 0,
    completedRuns: 1,
    isWicket: false
};

const result = applyDelivery(innings, delivery);

console.log("Score:", result.innings.runs);
console.log("Wickets:", result.innings.wickets);
console.log("Legal balls:", result.innings.legalBalls);
console.log("Striker:", result.innings.striker);
console.log("Non-striker:", result.innings.nonStriker);
console.log("Over completed:", result.overCompleted);

console.log(result.innings.battingStats[0]);
console.log(result.innings.bowlingStats[0]);