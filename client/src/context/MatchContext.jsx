import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import {
    getMatches,
    getBalls
} from "../services/matchService";

import { useWebSocket } from "../hooks/useWebSocket";

const MatchContext = createContext(null);

const MATCH_ID = "demo";
const MAX_BALLS = 50;

export const MatchProvider = ({ children }) => {

    const [match, setMatch] = useState(null);
    const [teams, setTeams] = useState([]);
    const [balls, setBalls] = useState([]);

    const [initialSeq, setInitialSeq] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [predictionVersion, setPredictionVersion] = useState(0);
    const [chatMessages, setChatMessages] = useState([]);

    const addChatMessages = useCallback((messages) => {

        setChatMessages(previous =>

            mergeChatMessages(previous, messages)

        );

    }, []);

    // Fetch initial match information
    useEffect(() => {
        let isActive = true;

        const loadMatch = async () => {
            try {
                setLoading(true);
                setError(null);

                const data = await getMatches();

                const currentMatch = data.matches.find(
                    item => item.matchId === MATCH_ID
                );

                if (!currentMatch) {
                    throw new Error("Match not found");
                }

                const since = Math.max(
                    0,
                    currentMatch.lastSeq - MAX_BALLS
                );

                const ballData = await getBalls(
                    MATCH_ID,
                    since
                );

                const recentBalls = ballData.balls
                    .filter(ball =>
                        ball.cycleId === currentMatch.cycleId &&
                        ball.seq <= currentMatch.lastSeq
                    )
                    .slice(-MAX_BALLS);

                if (!isActive) return;

                setMatch(currentMatch);
                setTeams(data.teams);
                setBalls(recentBalls);

                setInitialSeq(currentMatch.lastSeq);

            } catch (err) {
                if (!isActive) return;

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Failed to load match"
                );

            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadMatch();

        return () => {
            isActive = false;
        };

    }, []);

    // Handle incoming WebSocket messages
    const handleMessage = (data) => {

        if (data.type === "resync") {

            // Replace outdated match state
            setMatch(data.match);

            // Replace outdated balls with recent highlights
            setBalls(
                (data.highlights || [])
                    .filter(ball =>
                        ball.cycleId === data.match.cycleId
                    )
                    .sort((a, b) => a.seq - b.seq)
                    .slice(-MAX_BALLS)
            );

            // Refresh predictions and leaderboard
            setPredictionVersion(previous => previous + 1);

            return;
        }

        if (data.type === "ball") {

            setBalls(previousBalls => {

                const currentBalls = previousBalls.filter(
                    ball => ball.cycleId === data.cycleId
                );

                const exists = currentBalls.some(
                    ball => ball.seq === data.seq
                );

                if (exists) {
                    return currentBalls;
                }

                // Avoid storing full match snapshot
                // inside every frontend ball entry
                const { match: snapshot, ...ball } = data;

                return [...currentBalls, ball]
                    .slice(-MAX_BALLS);
            });

            if (data.match) {
                setMatch(previousMatch => {
                    if (
                        previousMatch &&
                        previousMatch.lastSeq > data.match.lastSeq
                    ) {
                        return previousMatch;
                    }

                    return data.match;
                });
            }
        }

        if (data.type === "snapshot") {

            setMatch(previousMatch => {
                if (
                    previousMatch &&
                    previousMatch.lastSeq > data.match.lastSeq
                ) {
                    return previousMatch;
                }

                return data.match;
            });

            setBalls(previousBalls =>
                previousBalls.filter(
                    ball => ball.cycleId === data.match.cycleId
                )
            );
        }

        if (data.type === "commentary") {

            setBalls(previousBalls =>
                previousBalls.map(ball =>
                    ball.seq === data.seq
                        ? {
                            ...ball,
                            commentary: data.commentary
                        }
                        : ball
                )
            );
        }

        if (data.type === "predictions_updated") {

            setPredictionVersion(previous => previous + 1);

        }

        if (data.type === "chat") {

            addChatMessages([data.message]);

        }
    };

    const { connectionStatus } = useWebSocket(
        MATCH_ID,
        initialSeq,
        handleMessage
    );

    return (
        <MatchContext.Provider
            value={{
                match,
                teams,
                balls,
                loading,
                error,
                connectionStatus,
                predictionVersion,
                chatMessages,
                addChatMessages
            }}
        >
            {children}
        </MatchContext.Provider>
    );
};

const mergeChatMessages = (previous, incoming) => {

    const messageMap = new Map();

    for (const message of [...previous, ...incoming]) {

        messageMap.set(message._id, message);

    }

    return Array.from(messageMap.values())

        .sort((a, b) => {

            const difference =
                new Date(a.createdAt) -
                new Date(b.createdAt);

            return difference ||
                a._id.localeCompare(b._id);

        })

        .slice(-50);
};


export const useMatch = () => {
    return useContext(MatchContext);
};