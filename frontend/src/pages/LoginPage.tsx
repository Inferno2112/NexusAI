import { useState } from "react";
import type { FormEvent } from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../features/auth/AuthContext";

export default function LoginPage() {
    const { login } = useAuth();

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            await login({
                email,
                password
            });

            navigate("/dashboard", {
                replace: true
            });

        } catch {
            setError(
                "Unable to sign in. Check your credentials."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 space-y-5"
            >
                <h1 className="text-3xl font-bold">
                    NexusAI
                </h1>

                <p className="text-zinc-400">
                    Sign in to your account
                </p>

                {error && (
                    <p role="alert" className="text-red-400">
                        {error}
                    </p>
                )}

                <label className="block">
                    Email
                    <input
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3"
                    />
                </label>

                <label className="block">
                    Password
                    <input
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3"
                    />
                </label>

                <button
                    type="button"
                    className="text-sm text-violet-300 hover:underline"
                    onClick={() => setShowPassword(visible => !visible)}
                >
                    {showPassword ? "Hide Password" : "Show Password"}
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-violet-600 p-3 font-medium disabled:opacity-50"
                >
                    {loading ? "Signing in..." : "Sign in"}
                </button>

                <p className="text-sm text-zinc-400">
                    New to NexusAI?{" "}
                    <Link
                        to="/register"
                        className="text-violet-400"
                    >
                        Create an account
                    </Link>
                </p>
            </form>
        </main>
    );
}