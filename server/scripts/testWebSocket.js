import WebSocket from "ws";

const CLIENT_COUNT = 50;
const TEST_DURATION = 30000;

const WS_URL =
    process.env.TEST_WS_URL || "ws://localhost:5000/ws";

const clients = [];
const readyClients = new Set();
const ballRecords = new Map();

let connectionErrors = 0;
let duplicateBalls = 0;
let sequenceErrors = 0;
let testing = false;

const startTest = () => {

    testing = true;

    console.log("\nAll 50 clients are ready.");
    console.log("Testing for 30 seconds...\n");

    setTimeout(printResults, TEST_DURATION);
};

const printResults = () => {

    testing = false;

    let successfulBalls = 0;
    let missedDeliveries = 0;
    let maxSpread = 0;

    for (const [seq, record] of ballRecords) {

        const receivedCount = record.clients.size;

        const spread =
            record.lastReceived - record.firstReceived;

        maxSpread = Math.max(maxSpread, spread);

        if (receivedCount === CLIENT_COUNT && spread <= 1000) {
            successfulBalls++;
        }

        missedDeliveries += CLIENT_COUNT - receivedCount;

        console.log(
            `Ball ${seq}: ${receivedCount}/${CLIENT_COUNT} clients, spread: ${spread}ms`
        );
    }

    console.log("\n========== TEST RESULTS ==========");

    console.log("Connected clients:", readyClients.size);
    console.log("Total balls tested:", ballRecords.size);
    console.log("Successful broadcasts:", successfulBalls);
    console.log("Missed deliveries:", missedDeliveries);
    console.log("Duplicate balls:", duplicateBalls);
    console.log("Sequence errors:", sequenceErrors);
    console.log("Connection errors:", connectionErrors);
    console.log("Maximum delivery spread:", maxSpread, "ms");

    const passed =
        readyClients.size === CLIENT_COUNT &&
        ballRecords.size > 0 &&
        successfulBalls === ballRecords.size &&
        missedDeliveries === 0 &&
        duplicateBalls === 0 &&
        sequenceErrors === 0 &&
        connectionErrors === 0;

    console.log("\nResult:", passed ? "PASSED" : "FAILED");

    for (const socket of clients) {
        socket.terminate();
    }

    process.exit(passed ? 0 : 1);
};

const createClient = (clientId, since) => {

    const socket = new WebSocket(
        `${WS_URL}?matchId=demo&since=${since}`
    );

    clients.push(socket);

    let lastSeq = since;

    socket.on("message", rawData => {

        const data = JSON.parse(rawData.toString());

        if (data.type === "replay_complete") {

            readyClients.add(clientId);

            if (readyClients.size === CLIENT_COUNT && !testing) {
                startTest();
            }

            return;
        }

        if (data.type !== "ball") return;

        if (data.seq <= lastSeq) {
            duplicateBalls++;
            return;
        }

        if (data.seq !== lastSeq + 1) {
            sequenceErrors++;
        }

        lastSeq = data.seq;

        if (!testing) return;

        const now = Date.now();

        if (!ballRecords.has(data.seq)) {

            ballRecords.set(data.seq, {
                clients: new Set(),
                firstReceived: now,
                lastReceived: now
            });
        }

        const record = ballRecords.get(data.seq);

        record.clients.add(clientId);
        record.lastReceived = now;
    });

    socket.on("error", error => {

        connectionErrors++;

        console.error(
            `Client ${clientId}:`,
            error.message
        );
    });

    socket.on("close", () => {
        if (testing) {
            connectionErrors++;
        }
    });
};

const since = Number(process.argv[2]);

if (!Number.isSafeInteger(since) || since < 0) {

    console.error(
        "Provide a valid current sequence number."
    );

    process.exit(1);
}

console.log(`Connecting ${CLIENT_COUNT} clients...`);

for (let i = 1; i <= CLIENT_COUNT; i++) {
    createClient(i, since);
}

// Prevent the script from waiting indefinitely
setTimeout(() => {

    if (readyClients.size !== CLIENT_COUNT) {

        console.error(
            "Connection timeout:",
            readyClients.size,
            "clients ready"
        );

        clients.forEach(socket => socket.terminate());

        process.exit(1);
    }

}, 20000).unref();