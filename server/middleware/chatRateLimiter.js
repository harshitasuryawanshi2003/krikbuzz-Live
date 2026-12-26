const userRequests = new Map();

const WINDOW_MS = 10000;

const MAX_MESSAGES = 5;

export const chatRateLimiter = (req, res, next) => {

    const userId = req.user._id.toString();

    const now = Date.now();

    const timestamps =
        userRequests.get(userId) || [];

    // Remove timestamps older than 10 seconds

    const recentRequests = timestamps.filter(
        time => now - time < WINDOW_MS
    );

    // Reject if limit is reached

    if (recentRequests.length >= MAX_MESSAGES) {

        const retryAfter = Math.ceil(

            (
                WINDOW_MS -
                (now - recentRequests[0])
            ) / 1000

        );

        res.set("Retry-After", retryAfter.toString());

        return res.status(429).json({

            message: "Too many messages. Please wait.",

            retryAfter

        });
    }

    // Record current request

    recentRequests.push(now);

    userRequests.set(userId, recentRequests);

    next();
};


// Periodically remove inactive users from Map

const cleanupTimer = setInterval(() => {

    const now = Date.now();

    for (const [userId, timestamps] of userRequests) {

        const recentRequests = timestamps.filter(
            time => now - time < WINDOW_MS
        );

        if (recentRequests.length === 0) {

            userRequests.delete(userId);

        } else {

            userRequests.set(userId, recentRequests);

        }
    }

}, 60000);

cleanupTimer.unref();