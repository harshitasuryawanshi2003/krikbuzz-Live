import { WebSocketServer, WebSocket } from "ws";
import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import { formatBall } from "../utils/formatBall.js";

let wss = null;
const MAX_REPLAY_BALLS = 500;
const MAX_HIGHLIGHTS = 50;

const sendBall = (socket, ball) => {

    if (socket.readyState !== WebSocket.OPEN) {
        return;
    }

    if (ball.seq <= socket.lastSeq) {
        return;
    }

    socket.send(JSON.stringify(ball));

    socket.lastSeq = ball.seq;
};

export const initializeWebSocket = (server) => {

    wss = new WebSocketServer({
        server,
        path: "/ws",
        maxPayload: 16 * 1024
    });

    wss.on("connection", async (socket, request) => {

        socket.isAlive = true;

        socket.on("pong", () => {
            socket.isAlive = true;
            console.log("Pong received from client");
        });

        socket.on("error", (error) => {
            console.error("Socket error:", error.message);
        });

        socket.on("close", () => {
            console.log("Client disconnected");
        });

        try {

            const url = new URL(
                request.url,
                "http://localhost"
            );

            const matchId = url.searchParams.get("matchId");

            const since = Number(
                url.searchParams.get("since") ?? 0
            );

            if (
                !matchId ||
                !Number.isSafeInteger(since) ||
                since < 0
            ) {
                socket.close(1008, "Invalid parameters");
                return;
            }

            // Initialize subscription before database queries
            socket.matchId = matchId;
            socket.lastSeq = since;
            socket.isReplaying = true;
            socket.buffer = [];

            const match = await Match.findOne({
                matchId
            }).lean();

            if (!match) {
                socket.close(1008, "Match not found");
                return;
            }

            if (since > match.lastSeq) {
                socket.close(1008, "Invalid sequence");
                return;
            }


            const replayUntil = match.lastSeq;

            const missedCount = replayUntil - since;

            let missedBalls = [];

            let requiresReset = missedCount > MAX_REPLAY_BALLS;

            // Fetch missed balls only if the gap is reasonable
            if (!requiresReset && missedCount > 0) {

                missedBalls = await Ball.find({
                    matchId,
                    seq: {
                        $gt: since,
                        $lte: replayUntil
                    }
                }).sort({ seq: 1 }).lean();

                // Check whether some historical balls have expired
                if (missedBalls.length !== missedCount) {
                    requiresReset = true;
                }
            }

            if (socket.readyState !== WebSocket.OPEN) {
                return;
            }

            if (requiresReset) {

                // Fetch recent highlights from the current match cycle
                const highlights = await Ball.find({
                    matchId,
                    cycleId: match.cycleId,
                    seq: {
                        $gt: since,
                        $lte: replayUntil
                    },
                    $or: [
                        { isWicket: true },
                        { batRuns: { $in: [4, 6] } }
                    ]
                })
                    .sort({ seq: -1 })
                    .limit(MAX_HIGHLIGHTS)
                    .lean();

                if (socket.readyState !== WebSocket.OPEN) {
                    return;
                }

                socket.send(JSON.stringify({
                    type: "resync",
                    seq: replayUntil,
                    match: match,
                    highlights: highlights.reverse().map(formatBall),
                    reason: missedCount > MAX_REPLAY_BALLS
                        ? "replay_limit_exceeded"
                        : "history_expired"
                }));

                // Advance the sequence to the snapshot boundary
                socket.lastSeq = replayUntil;

            } else {

                // Normal replay for short disconnections
                for (const ball of missedBalls) {
                    sendBall(socket, formatBall(ball));
                }
            }

            if (socket.readyState !== WebSocket.OPEN) {
                return;
            }

            // 2. Send match snapshot at replay boundary
            socket.send(JSON.stringify({
                type: "snapshot",
                seq: replayUntil,
                match: match
            }));

            // 3. Send buffered live deliveries
            socket.buffer.sort((a, b) => a.seq - b.seq);

            for (const ball of socket.buffer) {
                sendBall(socket, ball);
            }

            // 4. Clear buffer
            socket.buffer = [];
            socket.isReplaying = false;

            // 5. Inform frontend that replay is complete
            socket.send(JSON.stringify({
                type: "replay_complete",
                seq: socket.lastSeq
            }));

            console.log(
                `Client subscribed to ${matchId}, ` +
                (
                    requiresReset
                        ? `resynchronized at seq ${replayUntil}`
                        : `replayed ${missedBalls.length} balls`
                )
            );

        } catch (error) {

            console.error("WebSocket error:", error.message);

            socket.close(1011, "Internal server error");
        }

    });

    console.log("WebSocket server initialized");

    const heartbeatInterval = setInterval(() => {

        for (const client of wss.clients) {

                if (client.isAlive === false) {

                    console.log("Terminating inactive client");

                    client.terminate();

                    continue;
                }

                if (client.readyState !== WebSocket.OPEN) {
                    continue;
                }

                client.isAlive = false;

                client.ping();
            }

    }, 30000);


    wss.on("close", () => {
        clearInterval(heartbeatInterval);
    });

    return wss;
};

export const broadcastToMatch = (matchId, data) => {

    if (!wss) return;

    const message = JSON.stringify(data);

    for (const client of wss.clients) {

        if (
            client.readyState !== WebSocket.OPEN ||
            client.matchId !== matchId
        ) {
            continue;
        }

        if (data.type === "ball") {

            if (client.isReplaying) {
                client.buffer.push(data);
            } else {
                sendBall(client, data);
            }

        } else {

            client.send(message);

        }
    }
};