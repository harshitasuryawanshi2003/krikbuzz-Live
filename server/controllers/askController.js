import { askMatch } from "../services/askService.js";

export const askQuestion = async (req, res) => {

    try {

        const { id } = req.params;
        const { question } = req.body;

        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.trim().length > 300
        ) {
            return res.status(400).json({
                message: "Question must contain 1 to 300 characters"
            });
        }

        const answer = await askMatch(
            id,
            question.trim()
        );

        if (answer === null) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        return res.status(200).json({
            answer
        });

    } catch (error) {

        console.error("Ask Match error:", error.message);

        return res.status(503).json({
            message: "AI assistant is temporarily unavailable. Please try again."
        });
    }
};