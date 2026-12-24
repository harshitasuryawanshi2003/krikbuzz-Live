import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import CricketIcon from "../components/CricketIcon";

const Navbar = () => {

    const { user, logout } = useAuth();

    return (

        <header className="sticky top-0 z-40
            bg-app-bg border-b border-app-border">

            <div className="max-w-6xl mx-auto px-4
                h-16 flex items-center justify-between">

                {/* Logo */}

                <div className="flex items-center gap-3">

                    <div className="w-9 h-9 rounded-xl
                        bg-app-primary flex items-center
                        justify-center">

                        <CricketIcon
                            size={22}
                            className="text-black"
                        />

                    </div>

                    <h1 className="text-lg font-bold
                        tracking-tight">

                        Krikbuzz
                        <span className="text-app-primary">
                            {" "}Live
                        </span>

                    </h1>

                </div>

                {/* User section */}

                <div className="flex items-center gap-3">

                    {user?.role === "admin" && (

                        <span className="flex items-center
                            gap-1 text-xs text-app-primary">

                            <ShieldCheck size={16} />

                            <span className="hidden sm:inline">
                                Admin
                            </span>

                        </span>

                    )}

                    <div className="w-8 h-8 rounded-full
                        bg-app-input flex items-center
                        justify-center text-sm font-medium">

                        {user?.name?.charAt(0).toUpperCase() || "U"}

                    </div>

                    <span className="hidden sm:block
                        text-sm text-app-muted">

                        {user?.name}

                    </span>

                    <button
                        onClick={logout}
                        aria-label="Sign out"
                        className="flex items-center gap-2
                            border border-app-border
                            rounded-full px-3 py-2
                            text-sm text-app-muted
                            hover:text-white
                            hover:bg-app-input transition"
                    >

                        <LogOut size={16} />

                        <span className="hidden sm:inline">
                            Sign out
                        </span>

                    </button>

                </div>

            </div>

        </header>
    );
};

export default Navbar;