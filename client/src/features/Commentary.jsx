import { useState } from "react";
import { Languages } from "lucide-react";

import { useMatch } from "../context/MatchContext";
import BallIndicator from "../components/BallIndicator";

import { getPlayerName,generateBasicCommentary} from "../utils/cricketUtils";

const Commentary = () => {

    const {
        match,
        balls,
        teams,
        loading,
        error,
        connectionStatus
    } = useMatch();

    // Restore previously selected language
    const [language, setLanguage] = useState(() => {

        const savedLanguage = localStorage.getItem(
            "commentaryLanguage"
        );

        const supportedLanguages = [
            "en",
            "hi",
            "hinglish"
        ];

        return supportedLanguages.includes(savedLanguage)
            ? savedLanguage
            : "en";
    });

    // Handle language change
    const handleLanguageChange = (event) => {

        const selectedLanguage = event.target.value;

        setLanguage(selectedLanguage);

        localStorage.setItem(
            "commentaryLanguage",
            selectedLanguage
        );
    };

    if (loading) {
        return (
            <p className="text-app-muted p-4">
                Loading commentary...
            </p>
        );
    }

    if (error || !match) {
        return (
            <p className="text-app-danger p-4" role="alert">
                Commentary unavailable.
            </p>
        );
    }

    // Latest delivery should appear first
    const sortedBalls = [...balls].reverse();

    const statusLabels = {
        live: "● LIVE",
        connecting: "Connecting...",
        "catching-up": "Catching up...",
        disconnected: "Disconnected"
    };

    return (
        <section className="space-y-3">

            {/* Heading and language selector */}

            <div className="flex flex-wrap items-center justify-between gap-3 py-2">

                <h2 className="text-lg font-semibold">
                    Live Commentary
                </h2>

                <div className="flex items-center gap-3">

                    {/* Connection status */}

                    <span
                        className={`text-xs ${
                            connectionStatus === "live"
                                ? "text-app-primary"
                                : "text-app-warning"
                        }`}
                    >
                        {statusLabels[connectionStatus]}
                    </span>

                    {/* Language dropdown */}

                    <div className="flex items-center gap-2 bg-app-input rounded-lg px-2 py-1.5">

                        <Languages
                            size={16}
                            className="text-app-muted"
                            aria-hidden="true"
                        />

                        <select
                            value={language}
                            onChange={handleLanguageChange}
                            aria-label="Commentary language"
                            className="bg-app-input text-white text-xs cursor-pointer"
                        >
                            <option value="en">
                                English
                            </option>

                            <option value="hi">
                                हिन्दी
                            </option>

                            <option value="hinglish">
                                Hinglish
                            </option>

                        </select>

                    </div>

                </div>

            </div>

            {/* Empty state */}

            {sortedBalls.length === 0 && (
                <div className="bg-app-card rounded-xl p-6 text-center">

                    <p className="text-app-muted">
                        Waiting for the first delivery...
                    </p>

                </div>
            )}

            {/* Ball-by-ball commentary */}

            {sortedBalls.map((ball, index) => {

                const batter = getPlayerName(
                    teams,
                    ball.batterId
                );

                const bowler = getPlayerName(
                    teams,
                    ball.bowlerId
                );

                // Use English AI commentary if available.
                // Otherwise use the selected language template.

                const commentary =
                    language === "en" && ball.commentary
                        ? ball.commentary
                        : generateBasicCommentary(
                            ball,
                            teams,
                            language
                        );

                const previousBall = sortedBalls[index - 1];

                const showInningsHeading =
                    index === 0 ||
                    previousBall.innings !== ball.innings;

                return (
                    <div key={ball.seq}>

                        {/* Innings heading */}

                        {showInningsHeading && (
                            <p className="text-xs text-app-muted py-3">
                                {ball.innings === 1
                                    ? "1st Innings"
                                    : "2nd Innings"}
                            </p>
                        )}

                        <article
                            className={`
                                bg-app-card rounded-xl p-4
                                flex gap-3 border-l-2
                                ${ball.isWicket
                                    ? "border-red-500"
                                    : ball.batRuns === 4 ||
                                      ball.batRuns === 6
                                        ? "border-app-primary"
                                        : "border-transparent"}
                            `}
                        >

                            {/* Delivery indicator */}

                            <div className="flex flex-col items-center gap-2 w-10 shrink-0">

                                <span className="text-xs text-app-muted">
                                    {ball.over}.{ball.ball}
                                </span>

                                <BallIndicator ball={ball} />

                            </div>

                            {/* Commentary content */}

                            <div className="flex-1 min-w-0">

                                <p className="text-sm font-medium mb-1">
                                    {bowler} to {batter}
                                </p>

                                {language === "en" && ball.commentary && (
                                    <span className="text-xs text-app-primary">
                                        ✨ AI Commentary
                                    </span>
                                )}

                                <p
                                    lang={language === "hi"
                                        ? "hi"
                                        : language === "hinglish"
                                            ? "hi-Latn"
                                            : "en"}
                                    className="text-sm text-app-muted leading-relaxed"
                                >
                                    {commentary}
                                </p>

                                <p className="text-xs text-app-muted mt-2">
                                    Score: {ball.score}/{ball.wickets}
                                </p>

                            </div>

                        </article>

                    </div>
                );
            })}

        </section>
    );
};

export default Commentary;