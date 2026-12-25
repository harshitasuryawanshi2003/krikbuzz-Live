export const getRunBucket = (runs) => {

    if (runs <= 5) {
        return "0-5";
    }

    if (runs <= 10) {
        return "6-10";
    }

    return "11+";
};


export const calculatePredictionPoints = (
    predictedBucket,
    actualBucket
) => {

    const buckets = ["0-5", "6-10", "11+"];

    const predictedIndex = buckets.indexOf(
        predictedBucket
    );

    const actualIndex = buckets.indexOf(
        actualBucket
    );

    if (predictedIndex === -1 || actualIndex === -1) {
        throw new Error("Invalid prediction bucket");
    }

    const difference = Math.abs(
        predictedIndex - actualIndex
    );

    if (difference === 0) {
        return 10;
    }

    if (difference === 1) {
        return 3;
    }

    return 0;
};