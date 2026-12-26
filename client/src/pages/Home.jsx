import { useState } from "react";
import { Sparkles, X } from "lucide-react";

import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
// import { useMatch } from "../context/MatchContext";
import Scoreboard from "../components/Scoreboard";
import Commentary from "../features/Commentary";
import Scorecard from "../features/Scorecard";
import Predictions from "../features/Predictions";
import Leaderboard from "../features/Leaderboard";
import FanChat from "../features/FanChat";
import AskMatch from "../features/AskMatch";

const Home = () => {

    const [activeTab, setActiveTab] = useState("commentary");

    const [showAI, setShowAI] = useState(false);

    const renderContent = () => {

        switch (activeTab) {

            case "commentary":
                return <Commentary />;

            case "scorecard":
                return <Scorecard />;

            case "predictions":
                return <Predictions />;

            case "leaderboard":
                return <Leaderboard />;

            case "chat":
                return <FanChat />;

            default:
                return null;
        }
    };

    return (

        <div className="min-h-screen bg-app-bg">

            {/* Navbar */}

            <Navbar />

            {/* Main content */}

            <main className="max-w-3xl mx-auto px-4 pt-4 pb-40">

                {/* Persistent scoreboard */}

                <Scoreboard />

                {/* Selected tab content */}

                <section className="mt-5">

                    {renderContent()}

                </section>

            </main>

            {/* Floating AI button */}

            <button
                onClick={() => setShowAI(true)}
                className="fixed bottom-24 right-4
                    sm:right-8 z-30
                    bg-app-primary text-black
                    rounded-full px-4 py-3
                    flex items-center gap-2
                    font-semibold shadow-lg
                    hover:brightness-110 transition"
            >

                <Sparkles size={20} />

                Ask AI

            </button>

            {/* AI assistant panel */}

            {showAI && (
                <section
                        aria-label="Krikbuzz AI assistant"
                        className="fixed inset-0 z-50
                        sm:inset-auto sm:top-20
                        sm:bottom-24 sm:right-6
                        sm:w-96 bg-app-card
                        sm:rounded-2xl
                        border border-app-border
                        shadow-2xl flex flex-col
                        min-h-0 overflow-hidden"
                >

                    <div className="flex items-center
                        justify-between p-4
                        border-b border-app-border shrink-0" >

                        <div className="flex items-center gap-2">

                            <Sparkles
                                className="text-app-primary"
                            />

                            <h2 className="font-semibold">
                                Krikbuzz AI
                            </h2>

                        </div>

                        <button
                            onClick={() => setShowAI(false)}
                            aria-label="Close AI assistant"
                        >

                            <X size={22} />

                        </button>

                    </div>

                    <div className="flex flex-col flex-1 min-h-0">
                        <AskMatch />
                    </div>

                </section>

            )}

            {/* Bottom navigation */}

            <BottomNav
                activeTab={activeTab}
                setActiveTab={setActiveTab}
            />

        </div>
    );
};

export default Home;