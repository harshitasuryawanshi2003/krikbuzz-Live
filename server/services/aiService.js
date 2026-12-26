import { GoogleGenAI } from "@google/genai";

let ai = null;

const getAIClient = () => {

    if (!process.env.GEMINI_API_KEY) {

        throw new Error("Gemini API key is missing");

    }

    if (!ai) {

        ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });

    }

    return ai;
};


export const generateAIResponse = async (
    prompt,
    options = {}
) => {

    const client = getAIClient();

    const model = process.env.GEMINI_MODEL;

    if (!model) {
        throw new Error("Gemini model is missing");
    }

    const response = await client.models.generateContent({

        model,

        contents: prompt,

        config: {

            temperature: options.temperature ?? 0.2,

            maxOutputTokens:
                options.maxOutputTokens ?? 256,

            httpOptions: {
                timeout: 15000
            }

        }

    });

    const text = response.text?.trim();

    if (!text) {

        throw new Error("Empty AI response");

    }

    return text;
};