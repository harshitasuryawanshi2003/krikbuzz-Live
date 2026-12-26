const requests = new Map();

const WINDOW_MS = 60000;
const MAX_REQUESTS = 3;

export const askRateLimiter = (req, res, next) => {

    const userId = req.user._id.toString();

    const now = Date.now();

    const timestamps = (requests.get(userId) || [])
        .filter(time => now - time < WINDOW_MS);

    if (timestamps.length >= MAX_REQUESTS) {

        const retryAfter = Math.ceil(
            (WINDOW_MS - (now - timestamps[0])) / 1000
        );

        res.set("Retry-After", String(retryAfter));

        return res.status(429).json({
            message: "Too many questions. Please try again later.",
            retryAfter
        });
    }

    timestamps.push(now);

    requests.set(userId, timestamps);

    next();
};

// Remove expired entries from memory
setInterval(() => {

    const now = Date.now();

    for (const [userId, timestamps] of requests) {

        const active = timestamps.filter(
            time => now - time < WINDOW_MS
        );

        if (active.length === 0) {
            requests.delete(userId);
        } else {
            requests.set(userId, active);
        }
    }

}, WINDOW_MS).unref();