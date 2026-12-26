import { useEffect, useRef, useState } from "react";

const WS_URL = import.meta.env.VITE_WS_URL;

export const useWebSocket = (
    matchId,
    initialSeq,
    onMessage
) => {
    const socketRef = useRef(null);
    const lastSeqRef = useRef(initialSeq);
    const reconnectTimerRef = useRef(null);
    const onMessageRef = useRef(onMessage);

    const [connectionStatus, setConnectionStatus] =
        useState("disconnected");

    useEffect(() => {
        onMessageRef.current = onMessage;
    }, [onMessage]);

    useEffect(() => {
        if (!matchId || initialSeq == null) return;

        let isActive = true;

        lastSeqRef.current = initialSeq;

        const connect = () => {
            if (!isActive) return;

            setConnectionStatus("connecting");

            const socket = new WebSocket(
                `${WS_URL}?matchId=${encodeURIComponent(matchId)}&since=${lastSeqRef.current}`
            );

            socketRef.current = socket;

            socket.onopen = () => {
                if (!isActive) return;

                setConnectionStatus("catching-up");
            };

            socket.onmessage = (event) => {
                if (!isActive) return;

                try {
                    const data = JSON.parse(event.data);
                    
                    if (data.type === "resync") {
                        onMessageRef.current(data);

                        lastSeqRef.current = data.seq;

                        return;
                    }

                    if (data.type === "commentary") {
                        console.log("AI commentary received:", data);
                         onMessageRef.current(data);
                         return;
                    }

                    if (data.type === "ball") {
                        if (data.seq <= lastSeqRef.current) {
                            return;
                        }
                    }

                    onMessageRef.current(data);

                    if (data.type === "ball") {
                        lastSeqRef.current = data.seq;
                    }

                    if (data.type === "replay_complete") {
                        setConnectionStatus("live");
                    }

                } catch (error) {
                    console.error(
                        "WebSocket message error:",
                        error
                    );

                    socket.close();
                }
            };

            socket.onerror = (error) => {
                console.error("WebSocket error:", error);
            };

            socket.onclose = (event) => {
                if (!isActive) return;

                setConnectionStatus("disconnected");

                // Invalid match ID or sequence
                if (event.code === 1008) return;

                reconnectTimerRef.current = setTimeout(
                    connect,
                    3000
                );
            };
        };

        connect();

        return () => {
            isActive = false;

            clearTimeout(reconnectTimerRef.current);

            if (socketRef.current) {
                socketRef.current.close();
                socketRef.current = null;
            }
        };

    }, [matchId, initialSeq]);

    return { connectionStatus };
};