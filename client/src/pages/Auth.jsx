import { useState } from "react";
import { Eye, EyeOff} from "lucide-react";
import CricketIcon from "../components/CricketIcon";
import { useAuth } from "../context/AuthContext";

function Auth() {
    const { login, signup } = useAuth();

    const [isSignup, setIsSignup] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const switchMode = (signupMode) => {
        setIsSignup(signupMode);
        setError("");
        setPassword("");
        setConfirmPassword("");
        setShowPassword(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (isSignup) {
            if (password.length < 8) {
                setError("Password must contain at least 8 characters.");
                return;
            }

            if (password !== confirmPassword) {
                setError("Passwords do not match.");
                return;
            }
        }

        try {
            setLoading(true);

            if (isSignup) {
                await signup(name.trim(), email.trim(), password);
            } else {
                await login(email.trim(), password);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const inputStyle =
        "w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500";

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10">

            {/* Brand */}

            <div className="flex items-center gap-3 mb-8">
                <div className="bg-emerald-500 p-3 rounded-xl text-neutral-950">
                    <CricketIcon size={28} />
                </div>

                <div>
                    <h1 className="text-2xl font-bold">
                        Krikbuzz Live
                    </h1>

                    <p className="text-sm text-neutral-400">
                        Live match centre
                    </p>
                </div>
            </div>

            {/* Authentication Card */}

            <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8">

                {/* Sign in / Sign up Switch */}

                <div className="flex bg-neutral-800 rounded-full p-1 mb-6">

                    <button
                        type="button"
                        disabled={loading}
                        aria-pressed={!isSignup}
                        onClick={() => switchMode(false)}
                        className={`flex-1 py-2 rounded-full font-medium transition-colors cursor-pointer ${
                            !isSignup
                                ? "bg-emerald-500 text-neutral-950"
                                : "text-neutral-400"
                        }`}
                    >
                        Sign in
                    </button>

                    <button
                        type="button"
                        disabled={loading}
                        aria-pressed={isSignup}
                        onClick={() => switchMode(true)}
                        className={`flex-1 py-2 rounded-full font-medium transition-colors cursor-pointer ${
                            isSignup
                                ? "bg-emerald-500 text-neutral-950"
                                : "text-neutral-400"
                        }`}
                    >
                        Sign up
                    </button>

                </div>

                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Name - Signup only */}

                    {isSignup && (
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm mb-2"
                            >
                                Full name
                            </label>

                            <input
                                id="name"
                                type="text"
                                placeholder="Enter your name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                                maxLength={80}
                                required
                                className={inputStyle}
                            />
                        </div>
                    )}

                    {/* Email */}

                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm mb-2"
                        >
                            Email
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                            className={inputStyle}
                        />
                    </div>

                    {/* Password */}

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm mb-2"
                        >
                            Password
                        </label>

                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete={
                                    isSignup ? "new-password" : "current-password"
                                }
                                required
                                className={`${inputStyle} pr-12`}
                            />

                            <button
                                type="button"
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 cursor-pointer"
                            >
                                {showPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Confirm Password - Signup only */}

                    {isSignup && (
                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="block text-sm mb-2"
                            >
                                Confirm password
                            </label>

                            <input
                                id="confirmPassword"
                                type={showPassword ? "text" : "password"}
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                autoComplete="new-password"
                                required
                                className={inputStyle}
                            />

                            <p className="text-xs text-neutral-400 mt-2">
                                Password must contain at least 8 characters.
                            </p>
                        </div>
                    )}

                    {/* Error Message */}

                    {error && (
                        <div
                            role="alert"
                            className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-lg"
                        >
                            {error}
                        </div>
                    )}

                    {/* Submit Button */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold py-3 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading
                            ? "Please wait..."
                            : isSignup
                                ? "Create account"
                                : "Sign in"}
                    </button>

                </form>
            </div>

            {/* Footer */}

            <p className="text-neutral-400 text-sm text-center mt-6">
                Every fan sees the same ball at the same moment.
            </p>
        </div>
    );
}

export default Auth;