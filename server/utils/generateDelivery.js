const outcomes = [
    { type: "dot", weight: 28 },
    { type: "single", weight: 30 },
    { type: "double", weight: 10 },
    { type: "triple", weight: 2 },
    { type: "four", weight: 14 },
    { type: "six", weight: 6 },
    { type: "wicket", weight: 5 },
    { type: "wide", weight: 3 },
    { type: "noBall", weight: 2 }
];

const selectOutcome = () => {
    let random = Math.random() * 100;

    for (const outcome of outcomes) {
        if (random < outcome.weight) {
            return outcome.type;
        }

        random -= outcome.weight;
    }

    return "dot";
};

export const generateDelivery = () => {
    const outcome = selectOutcome();

    const delivery = {
        deliveryType: "normal",
        batRuns: 0,
        extraRuns: 0,
        completedRuns: 0,
        isWicket: false
    };

    switch (outcome) {
        case "single":
            delivery.batRuns = 1;
            delivery.completedRuns = 1;
            break;

        case "double":
            delivery.batRuns = 2;
            delivery.completedRuns = 2;
            break;

        case "triple":
            delivery.batRuns = 3;
            delivery.completedRuns = 3;
            break;

        case "four":
            delivery.batRuns = 4;
            break;

        case "six":
            delivery.batRuns = 6;
            break;

        case "wicket":
            delivery.isWicket = true;
            break;

        case "wide":
            delivery.deliveryType = "wide";
            delivery.extraRuns = 1;
            break;

        case "noBall":
            delivery.deliveryType = "noBall";
            delivery.extraRuns = 1;
            break;
    }

    return delivery;
};