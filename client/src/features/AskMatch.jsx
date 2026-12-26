import { useState, useEffect, useRef } from "react";
import { Sparkles, Send, LoaderCircle } from "lucide-react";

import { useMatch } from "../context/MatchContext";
import { askMatch } from "../services/askService";

import ReactMarkdown from "react-markdown";

const suggestedQuestions = [
    "What is the current score?",
    "Who is the highest run scorer?",
    "Who has taken the most wickets?",
    "How many sixes have been hit?"
];

const AskMatch = () => {

    const { match } = useMatch();

    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const messagesEndRef = useRef(null);
    const isRequestPending = useRef(false);

    // Scroll to the latest message
    useEffect(() => {

        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });

    }, [messages, loading]);

    const handleAsk = async (text) => {

        const trimmedQuestion = text.trim();

        if (
            !trimmedQuestion ||
            trimmedQuestion.length > 300 ||
            isRequestPending.current ||
            !match
        ) {
            return;
        }

        isRequestPending.current = true;

        setError("");
        setLoading(true);
        setQuestion("");

        // Display user's question immediately
        setMessages(previous => [
            ...previous,
            {
                role: "user",
                text: trimmedQuestion
            }
        ]);

        try {

            const data = await askMatch(
                match.matchId,
                trimmedQuestion
            );

            setMessages(previous => [
                ...previous,
                {
                    role: "assistant",
                    text: data.answer
                }
            ]);

        } catch (err) {

            if (err.response?.status === 429) {

                const retryAfter =
                    err.response.data.retryAfter;

                setError(
                    retryAfter
                        ? `Please wait ${retryAfter} seconds before asking again.`
                        : "Too many questions. Please try again later."
                );

            } else {

                setError(
                    err.response?.data?.message ||
                    "Unable to get an answer. Please try again."
                );
            }

        } finally {

            setLoading(false);
            isRequestPending.current = false;
        }
    };

    const handleSubmit = (event) => {

        event.preventDefault();

        handleAsk(question);
    };

    return (
        <div className="flex flex-col flex-1 min-h-0">

            {/* Conversation area */}

            <div
                className="flex-1 overflow-y-auto p-4 space-y-4"
                role="log"
                aria-live="polite"
                aria-label="AI conversation"
            >

                {/* Initial welcome screen */}

                {messages.length === 0 && (

                    <div className="space-y-5">

                        <div className="text-center py-6">

                            <Sparkles
                                size={32}
                                className="text-app-primary mx-auto mb-3"
                                aria-hidden="true"
                            />

                            <h3 className="font-semibold">
                                Ask anything about the match
                            </h3>

                            <p className="text-sm text-app-muted mt-2">
                                Get AI-powered answers based on
                                live match statistics.
                            </p>

                        </div>

                        <p className="text-xs text-app-muted">
                            Suggested questions
                        </p>

                        {suggestedQuestions.map(text => (

                            <button
                                key={text}
                                type="button"
                                onClick={() => handleAsk(text)}
                                disabled={loading || !match}
                                className="block w-full text-left
                                    bg-app-card border border-app-border
                                    rounded-xl p-3 text-sm
                                    hover:border-app-primary
                                    disabled:opacity-50"
                            >
                                {text}
                            </button>

                        ))}

                    </div>
                )}

                {/* Conversation messages */}

                {messages.map((message, index) => (

                    <div
                        key={index}
                        className={`flex ${
                            message.role === "user"
                                ? "justify-end"
                                : "justify-start"
                        }`}
                    >

                        <div
                            className={`max-w-[85%] rounded-xl
                                px-4 py-3 text-sm
                                whitespace-pre-wrap break-words
                                ${
                                    message.role === "user"
                                        ? "bg-app-primary/20"
                                        : "bg-app-card border border-app-border"
                                }`}
                        >

                            {message.role === "assistant" && (

                                <div className="flex items-center
                                    gap-1 text-app-primary
                                    text-xs mb-2">

                                    <Sparkles size={14} />

                                    Ask AI

                                </div>
                            )}

                            {message.role === "assistant" ? (
                                    <ReactMarkdown>
                                        {message.text}
                                    </ReactMarkdown>
                                ) : (
                                    message.text
                                )}

                        </div>

                    </div>
                ))}

                {/* Loading indicator */}

                {loading && (

                    <div
                        className="flex items-center gap-2
                            text-sm text-app-muted"
                        role="status"
                    >

                        <LoaderCircle
                            size={16}
                            className="animate-spin"
                        />

                        Analyzing match statistics...

                    </div>
                )}

                {/* Error message */}

                {error && (

                    <p
                        className="text-sm text-app-danger
                            bg-app-danger/10 rounded-lg p-3"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                <div ref={messagesEndRef} />

            </div>

            {/* Question input */}

            <form
                onSubmit={handleSubmit}
                className="p-4 border-t border-app-border"
            >

                <div className="flex items-center gap-2">

                    <input
                        type="text"
                        value={question}
                        onChange={event =>
                            setQuestion(event.target.value)
                        }
                        placeholder="Ask about the match..."
                        aria-label="Ask a match question"
                        maxLength={300}
                        disabled={loading || !match}
                        className="flex-1 min-w-0
                            bg-app-input border border-app-border
                            rounded-xl px-4 py-3 text-sm
                            focus:outline-none
                            focus:border-app-primary"
                    />

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            !question.trim() ||
                            !match
                        }
                        aria-label="Send question"
                        className="bg-app-primary text-black
                            rounded-xl p-3
                            disabled:opacity-50
                            disabled:cursor-not-allowed"
                    >

                        <Send size={20} />

                    </button>

                </div>

                <p className="text-[11px] text-app-muted
                    text-center mt-3">

                    AI answers use match statistics
                    and may contain mistakes.

                </p>

            </form>

        </div>
    );
};

export default AskMatch;