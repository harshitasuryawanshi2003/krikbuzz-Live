export const formatBall = (ball) => {
    const data = ball.toObject
        ? ball.toObject()
        : ball;

    const isLegal = data.deliveryType === "normal";

    const previousLegalBalls =
        data.legalBalls - (isLegal ? 1 : 0);

    return {
        ...data,

        type: "ball",

        totalRuns: data.batRuns + data.extraRuns,

        isLegal: isLegal,

        ball: (previousLegalBalls % 6) + 1,

        overs: `${Math.floor(data.legalBalls / 6)}.${data.legalBalls % 6}`
    };
};