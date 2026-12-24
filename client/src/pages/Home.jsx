import { useState } from "react";
import { Sparkles, X } from "lucide-react";

import Navbar from "../components/Navbar";
import BottomNav from "../components/BottomNav";
import { useMatch } from "../context/MatchContext";

const Home = () => {

    const [activeTab, setActiveTab] = useState("commentary");

    const [showAI, setShowAI] = useState(false);

    const {
        match,
        teams,
        balls,
        loading,
        error,
        connectionStatus
    } = useMatch();

    const renderContent = () => {

        switch (activeTab) {

            case "commentary":
                return <h2>Live Commentary</h2>;

            case "scorecard":
                return <h2>Match Scorecard</h2>;

            case "predictions":
                return <h2>Predict the Next Over</h2>;

            case "leaderboard":
                return <h2>Leaderboard</h2>;

            case "chat":
                return <h2>Fan Chat</h2>;

            default:
                return null;
        }
    };

    return (

        // <div className="min-h-screen bg-app-bg">

        //     <Navbar />

        //     <main className="max-w-3xl mx-auto px-4
        //         pt-4 pb-40">

        //         {/* Persistent scoreboard */}

        //         <section className="bg-app-card
        //             border border-app-border
        //             rounded-2xl p-5">

        //             <p className="text-sm text-app-muted">
        //                 Live Scoreboard
        //             </p>

        //             <p className="mt-2 text-app-primary">
        //                 Match data will appear here
        //             </p>

        //         </section>

        //         {/* Selected tab content */}

        //         <section className="mt-5">

        //             {renderContent()}

        //         </section>

        //     </main>

        //     {/* Floating AI button */}

        //     <button
        //         onClick={() => setShowAI(true)}
        //         className="fixed bottom-24 right-4
        //             sm:right-8 z-30
        //             bg-app-primary text-black
        //             rounded-full px-4 py-3
        //             flex items-center gap-2
        //             font-semibold shadow-lg
        //             hover:brightness-110 transition"
        //     >

        //         <Sparkles size={20} />

        //         Ask AI

        //     </button>

        //     {/* AI assistant panel */}

        //     {showAI && (

        //         <section
        //             aria-label="Krikbuzz AI assistant"
        //             className="fixed inset-0 z-50
        //                 sm:inset-auto sm:top-20
        //                 sm:bottom-24 sm:right-6
        //                 sm:w-96 bg-app-card
        //                 sm:rounded-2xl
        //                 border border-app-border
        //                 shadow-2xl flex flex-col"
        //         >

        //             <div className="flex items-center
        //                 justify-between p-4
        //                 border-b border-app-border">

        //                 <div className="flex items-center gap-2">

        //                     <Sparkles
        //                         className="text-app-primary"
        //                     />

        //                     <h2 className="font-semibold">
        //                         Krikbuzz AI
        //                     </h2>

        //                 </div>

        //                 <button
        //                     onClick={() => setShowAI(false)}
        //                     aria-label="Close AI assistant"
        //                 >

        //                     <X size={22} />

        //                 </button>

        //             </div>

        //             <div className="p-5 text-app-muted">

        //                 Ask questions based on actual match data.

        //             </div>

        //         </section>

        //     )}

        //     <BottomNav
        //         activeTab={activeTab}
        //         setActiveTab={setActiveTab}
        //     />

        // </div>
        <div className="bg-app-card rounded-xl p-4 mb-4">

    {loading && <p>Loading match...</p>}

    {error && (
        <p className="text-red-500">{error}</p>
    )}

    {match && (
        <>
            <p>Connection: {connectionStatus}</p>

            <p>Match: {match.matchId}</p>

            <p>Cycle: {match.cycleId}</p>

            <p>Innings: {match.currentInnings}</p>

            <p>Sequence: {match.lastSeq}</p>

            <p>
                Score: {
                    match.innings[
                        match.currentInnings - 1
                    ].runs
                }/{
                    match.innings[
                        match.currentInnings - 1
                    ].wickets
                }
            </p>

            <p>Recent balls: {balls.length}</p>

            <p>Teams loaded: {teams.length}</p>
        </>
    )}

</div>
    );
};

export default Home;