import {
    Mic,
    ClipboardList,
    Target,
    Trophy,
    MessagesSquare
} from "lucide-react";

const tabs = [
    {
        id: "commentary",
        label: "Live",
        icon: Mic
    },
    {
        id: "scorecard",
        label: "Scorecard",
        icon: ClipboardList
    },
    {
        id: "predictions",
        label: "Predict",
        icon: Target
    },
    {
        id: "leaderboard",
        label: "Ranks",
        icon: Trophy
    },
    {
        id: "chat",
        label: "Fan Chat",
        icon: MessagesSquare
    }
];

const BottomNav = ({ activeTab, setActiveTab }) => {

    return (

        <nav
            aria-label="Match navigation"
            className="fixed bottom-0 left-0 right-0
                z-40 bg-app-card border-t border-app-border
                pb-[env(safe-area-inset-bottom)]"
        >

            <div className="max-w-3xl mx-auto grid grid-cols-5">

                {tabs.map((tab) => {

                    const Icon = tab.icon;

                    const isActive = activeTab === tab.id;

                    return (

                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            aria-pressed={isActive}
                            className={`flex flex-col items-center
                                justify-center gap-1 py-3
                                transition-colors
                                ${isActive
                                    ? "text-app-primary"
                                    : "text-app-muted hover:text-white"
                                }`}
                        >

                            <Icon size={21} />

                            <span className="text-xs font-medium">
                                {tab.label}
                            </span>

                        </button>

                    );
                })}

            </div>

        </nav>

    );
};

export default BottomNav;