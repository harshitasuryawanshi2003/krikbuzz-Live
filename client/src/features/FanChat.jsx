import { useEffect, useRef, useState } from "react";

import {
    MessagesSquare,
    Send
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useMatch } from "../context/MatchContext";

import {
    getChatMessages,
    sendChatMessage
} from "../services/chatService";

const FanChat = () => {

    const { user } = useAuth();

    const {
        match,
        chatMessages,
        addChatMessages,
        connectionStatus
    } = useMatch();

    const [text, setText] = useState("");

    const [loading, setLoading] = useState(true);

    const [sending, setSending] = useState(false);

    const [error, setError] = useState("");

    const messagesContainerRef = useRef(null);

    const matchId = match?.matchId;

    const isFan = user?.role === "fan";

    const isConnected = connectionStatus === "live";


    // Fetch chat history

    useEffect(() => {

        if (!matchId) return;

        let isActive = true;

        const loadMessages = async () => {

            try {

                const data = await getChatMessages(
                    matchId
                );

                if (!isActive) return;

                addChatMessages(data.messages);

            } catch (err) {

                if (isActive) {

                    setError(

                        err.response?.data?.message ||
                        "Failed to load chat messages"

                    );

                }

            } finally {

                if (isActive) {
                    setLoading(false);
                }

            }
        };

        loadMessages();

        return () => {
            isActive = false;
        };

    }, [matchId,connectionStatus,addChatMessages]);


    // Automatically scroll to latest message

    useEffect(() => {

        const container = messagesContainerRef.current;

        if (container) {

            container.scrollTop =
                container.scrollHeight;

        }

    }, [chatMessages, loading]);


    // Send message

    const handleSubmit = async (event) => {

        event.preventDefault();

        const messageText = text.trim();

        if (
            !messageText ||
            messageText.length > 300 ||
            sending ||
            !isConnected ||
            !isFan
        ) return;

        setSending(true);
        setError("");

        try {

            const data = await sendChatMessage(

                matchId,

                messageText

            );

            addChatMessages([data.message]);

            setText("");

        } catch (err) {

            if (err.response?.status === 429) {

                const retryAfter =
                    err.response.data.retryAfter || 10;

                setError(

                    `Too many messages. Wait ${retryAfter} seconds.`

                );

            } else if (err.response?.status === 422) {

                setError(

                    "Message rejected. Please keep the conversation respectful."

                );

            } else {

                setError(

                    err.response?.data?.message ||
                    "Failed to send message"

                );

            }

        } finally {

            setSending(false);

        }
    };


    const formatTime = (date) => {

        return new Date(date).toLocaleTimeString(

            [],

            {
                hour: "2-digit",
                minute: "2-digit"
            }

        );
    };


    return (

        <section className="space-y-4">

            {/* Chat heading */}

            <div className="flex items-center
                justify-between">

                <h2 className="text-lg font-semibold
                    flex items-center gap-2">

                    <MessagesSquare
                        className="text-app-primary"
                    />

                    Fan Chat

                </h2>

                <span className={`text-xs ${

                    isConnected

                        ? "text-app-primary"

                        : "text-app-warning"

                }`}>

                    {isConnected

                        ? "● LIVE"

                        : "Reconnecting..."}

                </span>

            </div>


            {/* Chat container */}

            <div className="bg-app-card border
                border-app-border rounded-2xl
                overflow-hidden">

                {/* Messages */}

                <div

                    ref={messagesContainerRef}

                    role="log"

                    aria-label="Fan chat messages"

                    aria-live="polite"

                    className="h-[400px] overflow-y-auto
                        p-4 space-y-4"

                >

                    <p className="text-center text-xs
                        text-app-muted mb-4">

                        Welcome to the live match discussion!

                    </p>

                    {loading && (

                        <p className="text-app-muted
                            text-center text-sm">

                            Loading messages...

                        </p>

                    )}

                    {!loading &&
                        chatMessages.length === 0 && (

                        <p className="text-app-muted
                            text-center text-sm">

                            No messages yet.
                            Start the conversation!

                        </p>

                    )}

                    {chatMessages.map(message => {

                        const isOwnMessage =

                            message.userId === user?.id;

                        return (

                            <div

                                key={message._id}

                                className={`flex gap-2 ${

                                    isOwnMessage

                                        ? "justify-end"

                                        : "justify-start"

                                }`}

                            >

                                {!isOwnMessage && (

                                    <div className="w-8 h-8
                                        rounded-full bg-app-input
                                        flex items-center
                                        justify-center shrink-0
                                        text-sm font-semibold">

                                        {message.userName
                                            ?.charAt(0)
                                            .toUpperCase()}

                                    </div>

                                )}

                                <div className="max-w-[80%]
                                    min-w-0">

                                    <div className={`flex
                                        flex-wrap items-center
                                        gap-2 mb-1 ${

                                            isOwnMessage

                                                ? "justify-end"

                                                : ""

                                        }`}>

                                        <span className="text-xs
                                            font-medium">

                                            {isOwnMessage

                                                ? "You"

                                                : message.userName}

                                        </span>

                                        <span className="text-xs
                                            text-app-muted">

                                            {formatTime(
                                                message.createdAt
                                            )}

                                        </span>

                                    </div>

                                    <div className={`rounded-xl
                                        px-3 py-2 text-sm
                                        break-words
                                        whitespace-pre-wrap ${

                                            isOwnMessage

                                                ? "bg-emerald-950 border border-emerald-800"

                                                : "bg-app-input"

                                        }`}>

                                        {message.text}

                                    </div>

                                </div>

                            </div>
                        );
                    })}

                </div>


                {/* Message input */}

                <div className="border-t
                    border-app-border p-3">

                    {error && (

                        <p role="alert"
                            className="text-app-danger
                                text-sm mb-3">

                            {error}

                        </p>

                    )}

                    {isFan ? (

                        <>

                            <form

                                onSubmit={handleSubmit}

                                className="flex gap-2"

                            >

                                <input

                                    type="text"

                                    value={text}

                                    onChange={event =>
                                        setText(event.target.value)
                                    }

                                    maxLength={300}

                                    disabled={
                                        !isConnected || sending
                                    }

                                    aria-label="Chat message"

                                    placeholder={

                                        isConnected

                                            ? "Type a message..."

                                            : "Waiting for connection..."

                                    }

                                    className="flex-1 min-w-0
                                        bg-app-input
                                        border border-app-border
                                        rounded-xl px-3 py-3
                                        text-sm
                                        disabled:opacity-50"

                                />

                                <button

                                    type="submit"

                                    aria-label="Send message"

                                    disabled={

                                        !text.trim() ||
                                        sending ||
                                        !isConnected

                                    }

                                    className="bg-app-primary
                                        text-black rounded-xl
                                        px-4 flex items-center
                                        justify-center
                                        disabled:opacity-40"

                                >

                                    <Send size={18} />

                                </button>

                            </form>

                            <div className="flex
                                justify-between gap-2
                                mt-2 text-xs text-app-muted">

                                <span>

                                    {sending

                                        ? "Sending..."

                                        : "Keep the conversation respectful."}

                                </span>

                                <span>

                                    {text.length}/300

                                </span>

                            </div>

                        </>

                    ) : (

                        <p className="text-sm text-app-muted
                            text-center">

                            Admins can view the conversation.
                            Only fans can send messages.

                        </p>

                    )}

                </div>

            </div>

        </section>
    );
};

export default FanChat;