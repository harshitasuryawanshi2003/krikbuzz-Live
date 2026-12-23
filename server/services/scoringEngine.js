const swapStrike = (innings) => {
    const temp = innings.striker;

    innings.striker = innings.nonStriker;
    innings.nonStriker = temp;
};


const selectNextBowler = (innings) => {
    const availableBowlers = innings.bowlingStats.filter(
        bowler =>
            bowler.playerId !== innings.currentBowler &&
            bowler.legalBalls < 24
    );

    if (availableBowlers.length === 0) {
        throw new Error("No eligible bowler available");
    }

    const randomIndex = Math.floor(
        Math.random() * availableBowlers.length
    );

    return availableBowlers[randomIndex].playerId;
};

export const handleOverCompletion = (innings) => {

    swapStrike(innings);

    innings.currentBowler = selectNextBowler(innings);

};

export const applyDelivery = (innings, delivery) => {

    if (innings.isCompleted) {
        throw new Error("Innings is already completed");
    }

    const isLegal = delivery.deliveryType === "normal";

    const totalRuns = delivery.batRuns + delivery.extraRuns;

    const batter = innings.battingStats.find(
        player => player.playerId === innings.striker
    );

    const bowler = innings.bowlingStats.find(
        player => player.playerId === innings.currentBowler
    );

    if (!batter || !bowler) {
        throw new Error("Invalid batter or bowler");
    }

    // 1. Update team score
    innings.runs += totalRuns;

    // 2. Update extras
    if (delivery.deliveryType === "wide") {
        innings.extras.wides += delivery.extraRuns;
    }

    if (delivery.deliveryType === "noBall") {
        innings.extras.noBalls += delivery.extraRuns;
    }

    // 3. Update legal ball count
    if (isLegal) {
        innings.legalBalls++;
        bowler.legalBalls++;
    }

    // 4. Update batting statistics
    batter.runs += delivery.batRuns;

    if (delivery.deliveryType !== "wide") {
        batter.balls++;
    }

    if (delivery.batRuns === 4 &&
        delivery.completedRuns === 0) {
        batter.fours++;
    }

    if (delivery.batRuns === 6 &&
        delivery.completedRuns === 0) {
        batter.sixes++;
    }

    // 5. Update bowling statistics
    bowler.runsConceded += totalRuns;

    // 6. Handle wicket
    if (delivery.isWicket) {
        innings.wickets++;

        batter.isOut = true;

        bowler.wickets++;

        if (innings.wickets < 10) {
            const nextBatter =
                innings.battingStats[innings.nextBatterIndex];

            innings.striker = nextBatter.playerId;

            innings.nextBatterIndex++;
        } else {
            innings.striker = null;
        }
    }

    // 7. Rotate strike for completed runs
    if (!delivery.isWicket &&
        delivery.completedRuns % 2 !== 0) {
        swapStrike(innings);
    }

    // 8. Check whether over is completed
    const overCompleted =
        isLegal && innings.legalBalls % 6 === 0;

    return {
        innings,
        overCompleted
    };
};

export const isInningsComplete = (match, innings) => {

    if (innings.wickets >= 10) {
        return true;
    }

    if (innings.legalBalls >= match.totalOvers * 6) {
        return true;
    }

    if (
        innings.number === 2 &&
        match.target !== null &&
        innings.runs >= match.target
    ) {
        return true;
    }

    return false;
};