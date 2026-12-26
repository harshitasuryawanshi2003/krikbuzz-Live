import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema({

    matchId: {
        type: String,
        required: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    userName: {
        type: String,
        required: true
    },

    text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 300
    }

}, {
    timestamps: true,
    versionKey: false
});

chatMessageSchema.index({
    matchId: 1,
    createdAt: -1,
    _id: -1
});

const ChatMessage = mongoose.model(
    "ChatMessage",
    chatMessageSchema
);

export default ChatMessage;