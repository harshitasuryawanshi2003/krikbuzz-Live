import Ball from "../models/Ball.js";

export const configureBallRetention = async () => {
    const days = Number(
        process.env.BALL_RETENTION_DAYS ?? 0
    );

    if (!Number.isInteger(days) || days < 0) {
        throw new Error("Invalid BALL_RETENTION_DAYS");
    }

    await Ball.init();

    const indexName = "ball_retention_ttl";

    const indexes = await Ball.collection.indexes();

    const existingIndex = indexes.find(
        index => index.name === indexName
    );

    if (days === 0) {
        if (existingIndex) {
            await Ball.collection.dropIndex(indexName);
        }

        console.log("Ball retention: disabled");
        return;
    }

    const expireAfterSeconds = days * 24 * 60 * 60;

    if (existingIndex) {
        if (
            existingIndex.expireAfterSeconds ===
            expireAfterSeconds
        ) {
            console.log(`Ball retention: ${days} days`);
            return;
        }

        await Ball.collection.dropIndex(indexName);
    }

    await Ball.collection.createIndex(
        { createdAt: 1 },
        {
            name: indexName,
            expireAfterSeconds: expireAfterSeconds
        }
    );

    console.log(`Ball retention: ${days} days`);
};