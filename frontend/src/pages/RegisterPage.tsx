import { useState } from "react";
import type { FormEvent } from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../features/auth/AuthContext";

export default function RegisterPage() {
    const { register } = useAuth();

    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (form.password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            await register(form);

            navigate("/login", {
                replace: true
            });

        } catch {
            setError(
                "Registration failed. Check your details."
            );

        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3";

    return (
        <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 space-y-5"
            >
                <h1 className="text-3xl font-bold">
                    Create account
                </h1>

                <p className="text-zinc-400">
                    Get started with NexusAI
                </p>

                {error && (
                    <p role="alert" className="text-red-400">
                        {error}
                    </p>
                )}

                <label className="block">
                    Full name
                    <input
                        required
                        autoComplete="name"
                        minLength={2}
                        maxLength={100}
                        value={form.name}
                        onChange={e => setForm({
                            ...form,
                            name: e.target.value
                        })}
                        className={inputClass}
                    />
                </label>

                <label className="block">
                    Email
                    <input
                        type="email"
                        required
                        autoComplete="email"
                        value={form.email}
                        onChange={e => setForm({
                            ...form,
                            email: e.target.value
                        })}
                        className={inputClass}
                    />
                </label>

                <label className="block">
                    Password
                    <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={12}
                        maxLength={72}
                        autoComplete="new-password"
                        value={form.password}
                        onChange={e => setForm({
                            ...form,
                            password: e.target.value
                        })}
                        className={inputClass}
                    />
                </label>

                <label className="block">
                    Confirm Password
                    <input
                        type={showPassword ? "text" : "password"}
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        className={inputClass}
                    />
                </label>

                <button
                    type="button"
                    className="text-sm text-violet-300 hover:underline"
                    onClick={() => setShowPassword(visible => !visible)}
                >
                    {showPassword ? "Hide Password" : "Show Password"}
                </button>

                <p className="text-xs text-zinc-400">
                    Use at least 12 characters.
                </p>

                <button
                    disabled={loading}
                    type="submit"
                    className="w-full rounded-lg bg-violet-600 p-3 font-medium disabled:opacity-50"
                >
                    {loading ? "Creating..." : "Create account"}
                </button>

                <p className="text-sm text-zinc-400">
                    Already registered?{" "}
                    <Link
                        to="/login"
                        className="text-violet-400"
                    >
                        Sign in
                    </Link>
                </p>
            </form>
        </main>
    );
}