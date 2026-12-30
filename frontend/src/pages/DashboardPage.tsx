import Organizations from "../components/Organizations";
import { useState } from "react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../features/auth/AuthContext";

export default function DashboardPage() {
    const {
        user,
        logout,
        logoutAll,
        refresh
    } = useAuth();

    const navigate = useNavigate();

    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    const handleLogout = async (action: () => Promise<void>) => {
        setBusy(true);
        setMessage("");

        try {
            await action();

            navigate("/login", {
                replace: true
            });

        } catch {
            setMessage(
                "Logout failed. Please try again."
            );

        } finally {
            setBusy(false);
        }
    };

    const handleRefresh = async () => {
        setBusy(true);
        setMessage("");

        try {
            await refresh();

            setMessage("Session refreshed successfully");

        } catch {
            setMessage("Session expired");

        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="min-h-screen bg-zinc-950 text-white p-8">
            <header className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">
                    NexusAI
                </h1>

                <button
                    disabled={busy}
                    onClick={() => handleLogout(logout)}
                    className="rounded-lg bg-red-600 px-4 py-2 disabled:opacity-50"
                >
                    Logout
                </button>
            </header>

            {user && <Organizations key={user.id} userId={user.id} />}

            <section className="mt-10 max-w-xl rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
                <h2 className="text-2xl font-semibold">
                    Welcome, {user?.name}
                </h2>

                <p>Email: {user?.email}</p>

                <p>Role: {user?.role}</p>

                <p className="text-emerald-400">
                    Authenticated session
                </p>

                <button
                    disabled={busy}
                    onClick={handleRefresh}
                    className="rounded-lg bg-violet-600 px-4 py-2 disabled:opacity-50"
                >
                    Refresh session
                </button>

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleLogout(logoutAll)}
                    className="block rounded-lg border border-red-400 px-4 py-2 text-red-300 disabled:opacity-50"
                >
                    Logout All Devices
                </button>

                {message && (
                    <p role="status">{message}</p>
                )}
            </section>
        </main>
    );
}