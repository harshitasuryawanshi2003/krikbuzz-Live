import { createInnings } from "../services/matchService.js";

import {
    applyDelivery,
    handleOverCompletion
} from "../services/scoringEngine.js";

import { teams } from "../data/teams.js";

const innings = createInnings(1, teams[0], teams[1]);

const delivery = {
    deliveryType: "normal",
    batRuns: 0,
    extraRuns: 0,
    completedRuns: 0,
    isWicket: false
};

console.log("Before over:");

console.log("Striker:", innings.striker);
console.log("Bowler:", innings.currentBowler);

for (let i = 0; i < 6; i++) {

    const result = applyDelivery(innings, delivery);

    if (result.overCompleted) {
        handleOverCompletion(innings);
    }
}

console.log("\nAfter over:");

console.log("Legal balls:", innings.legalBalls);
console.log("Striker:", innings.striker);
console.log("Bowler:", innings.currentBowler);