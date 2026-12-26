import Ball from "../models/Ball.js";
import { generateAIResponse } from "./aiService.js";
import { broadcastToMatch } from "../websocket/socketHub.js";
import Team from "../models/Team.js";

let isGenerating = false;
let lastRequestTime = 0;
let retryAfter = 0;

export const generateCommentary = async (ball) => {
    const now = Date.now();


    if (isGenerating) {
        return;
    }

    if (now < retryAfter) {
        return;
    }

    const isImportant =
        ball.isWicket ||
        ball.batRuns === 4 ||
        ball.batRuns === 6;

    if (!isImportant) {
        return;
    }

    if (now - lastRequestTime < 15000) {
        return;
    }

    console.log("Generating AI commentary:", ball.seq);

    isGenerating = true;
    lastRequestTime = now;

    try {

        const teams = await Team.find().lean();

        const players = teams.flatMap(team => team.players);

        const batter = players.find(
            player => player.playerId === ball.batterId
        );

        const bowler = players.find(
            player => player.playerId === ball.bowlerId
        );

        const prompt = `
You are a cricket commentator.

Generate one exciting commentary sentence
using only the following ball information.

Ball data:
${JSON.stringify({
    batterName: batter?.name || "The batter",
    bowlerName: bowler?.name || "The bowler",
    deliveryType: ball.deliveryType,
    batRuns: ball.batRuns,
    extraRuns: ball.extraRuns,
    isWicket: ball.isWicket,
    score: ball.score,
    wickets: ball.wickets,
    overs: ball.overs
})}

Rules:
- Maximum 20 words.
- Do not invent player names or statistics.
- Do not invent shot direction or dismissal type.
- Return only the commentary sentence.
- Do not invent the shot type or player movements.
- Do not calculate remaining balls or predict outcomes.
- Use only explicitly supplied facts.
`;

        const response = await generateAIResponse(prompt, {
            temperature: 0.4,
            maxOutputTokens: 128
        });

        const commentary = response.trim().slice(0, 160);
        console.log("AI response:",response);

        await Ball.updateOne(
            {
                matchId: ball.matchId,
                seq: ball.seq
            },
            {
                $set: { commentary }
            }
        );

        broadcastToMatch(ball.matchId, {
            type: "commentary",
            matchId: ball.matchId,
            cycleId: ball.cycleId,
            seq: ball.seq,
            commentary
        });

    } catch (error) {
        console.error("Commentary error:", error.message);

        // Pause commentary requests on quota errors
        if (error.message.includes("429")) {
            retryAfter = Date.now() + 60000;
        }
    } finally {
        isGenerating = false;
    }
};