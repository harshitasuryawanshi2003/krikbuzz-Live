import { useAuth } from "../context/AuthContext";

function Home() {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4">

            <h1 className="text-3xl font-bold text-emerald-500">
                Krikbuzz Live
            </h1>

            <h2 className="text-xl">
                Welcome, {user?.name}
            </h2>

            <p className="text-neutral-400">
                Role: {user?.role}
            </p>

            <button
                onClick={logout}
                className="bg-emerald-500 text-black px-6 py-2 rounded-lg font-semibold"
            >
                Logout
            </button>

        </div>
    );
}

export default Home;