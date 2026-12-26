import Match from "../models/Match.js";
import ChatMessage from "../models/ChatMessage.js";

import {broadcastToMatch} from "../websocket/socketHub.js";
import { moderateMessage } from "../services/moderationService.js";


export const sendMessage = async (req, res) => {

    try {

        const { id } = req.params;

        const { text } = req.body;

        // Validate message

        if (
            typeof text !== "string" ||
            !text.trim() ||
            text.trim().length > 300
        ) {

            return res.status(400).json({

                message: "Message must contain 1-300 characters"

            });
        }

        // Validate match

        const match = await Match.exists({
            matchId: id
        });

        if (!match) {

            return res.status(404).json({
                message: "Match not found"
            });
        }

        let isAllowed;

        try {

            isAllowed = await moderateMessage(text.trim());

        } catch (error) {

            console.error(
                "Moderation error:",
                error.message
            );

            return res.status(503).json({

                message:
                    "Chat moderation is temporarily unavailable. Please try again."

            });
        }

        if (!isAllowed) {

            return res.status(422).json({

                message:
                    "Message rejected due to inappropriate content"

            });
        }

        // Save message

        const message = await ChatMessage.create({

            matchId: id,

            userId: req.user._id,

            userName: req.user.name,

            text: text.trim()

        });

        // Broadcast message to connected fans

        broadcastToMatch(id, {

            type: "chat",

            message: message.toObject()

        });

        return res.status(201).json({

            message

        });

    } catch (error) {

        console.error(
            "Send message error:",
            error.message
        );

        return res.status(500).json({

            message: "Failed to send message"

        });
    }
};


export const getChatMessages = async (req, res) => {

    try {

        const { id } = req.params;

        const match = await Match.exists({
            matchId: id
        });

        if (!match) {

            return res.status(404).json({
                message: "Match not found"
            });
        }

        const messages = await ChatMessage.find({

            matchId: id

        })
            .sort({
                createdAt: -1,
                _id: -1
            })
            .limit(50)
            .lean();

        return res.status(200).json({

            messages: messages.reverse()

        });

    } catch (error) {

        console.error(
            "Fetch chat messages error:",
            error.message
        );

        return res.status(500).json({

            message: "Failed to fetch messages"

        });
    }
};