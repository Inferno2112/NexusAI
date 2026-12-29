import type { Server } from "node:http";

import app from "./app.js";
import { env } from "./config/env.js";

import {
    connectDatabase,
    disconnectDatabase
} from "./db/index.js";

let server: Server | undefined;

let isShuttingDown = false;

const startServer = async () => {
    try {
        await connectDatabase();

        server = app.listen(env.PORT, () => {
            console.log(
                `NexusAI server running at http://localhost:${env.PORT}`
            );

            console.log(
                `Environment: ${env.NODE_ENV}`
            );
        });

        server.on("error", (error) => {
            console.error("HTTP server error:", error);

            void shutdown("HTTP_SERVER_ERROR", 1);
        });

    } catch (error) {
        console.error(
            "Failed to start NexusAI:",
            error
        );

        await shutdown("STARTUP_ERROR", 1);
    }
};

const shutdown = async (
    signal: string,
    exitCode = 0
) => {
    if (isShuttingDown) return;

    isShuttingDown = true;

    console.log(`${signal} received. Shutting down...`);

    const forceExit = setTimeout(() => {
        console.error("Shutdown timed out");
        process.exit(1);
    }, 10000);

    forceExit.unref();

    try {
        if (server?.listening) {
            await new Promise<void>((resolve, reject) => {
                server!.close((error) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });

            console.log("HTTP server closed");
        }

        await disconnectDatabase();

        clearTimeout(forceExit);

        process.exitCode = exitCode;

    } catch (error) {
        console.error("Shutdown failed:", error);

        process.exit(1);
    }
};

process.on("SIGINT", () => {
    void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
});

void startServer();