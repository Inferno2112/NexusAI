import { useEffect, useState } from "react";

import api from "../services/api";

import type {
  ApiResponse,
  HealthStatus
} from "../types/api.types";


function SystemStatusPage() {
  const [health, setHealth] =
    useState<HealthStatus | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const checkHealth = async () => {
      setLoading(true);
      setError(null);
      setHealth(null);

      try {
        const response = await api.get<
          ApiResponse<HealthStatus>
        >("/health", {
          signal: controller.signal
        });

        if (!controller.signal.aborted) {
          setHealth(response.data.data);
        }

      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to connect to backend");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void checkHealth();

    return () => controller.abort();

  }, [refreshCount]);

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">

      <div className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-zinc-900 p-8">

        <p className="text-sm text-violet-400">
          ENTERPRISE AI PLATFORM
        </p>

        <h1 className="mt-3 text-5xl font-bold">
          NexusAI
        </h1>

        <p className="mt-4 text-zinc-400">
          Enterprise Knowledge Intelligence
          & Agentic RAG Platform
        </p>

        <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-950 p-5">

          <h2 className="font-semibold">
            System Status
          </h2>

          {loading && (
            <p className="mt-3 text-zinc-400">
              Connecting to backend...
            </p>
          )}

          {error && (
            <p className="mt-3 text-red-400">
              {error}
            </p>
          )}

          {health && (
            <div className="mt-4 space-y-3">

              <p className="text-emerald-400">
                ● Backend connected
              </p>

              <p className="text-sm text-zinc-400">
                Service: {health.service}
              </p>

              <p className="text-sm text-zinc-400">
                Database:{" "}

                <span className={
                  health.database === "connected"
                    ? "text-emerald-400"
                    : "text-red-400"
                }>
                  {health.database}
                </span>
              </p>

              <p className="text-sm text-zinc-400">
                Uptime: {Math.floor(health.uptime)}s
              </p>

            </div>
          )}

        </div>

        <button
          onClick={() => setRefreshCount(prev => prev + 1)}
          disabled={loading}
          className="mt-5 w-full rounded-lg bg-violet-600
               px-4 py-2 font-medium text-white
               hover:bg-violet-700
               disabled:cursor-not-allowed
               disabled:opacity-50"
        >
          {loading ? "Checking..." : "Refresh Status"}
        </button>

        <p className="mt-6 text-xs text-zinc-500">
          Phase 1 · Module 1 · Development Build
        </p>

      </div>

    </main>
  );
}

export default SystemStatusPage;