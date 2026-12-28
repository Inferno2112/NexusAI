import app from "./app.js";
import { env } from "./config/env.js";

const server = app.listen(env.PORT, () => {
    console.log(
        `NexusAI server running at http://localhost:${env.PORT}`
    );

    console.log(
        `Environment: ${env.NODE_ENV}`
    );
});

const shutdown = (signal: string) => {
    console.log(`${signal} received. Shutting down...`);

    server.close((error) => {
        if (error) {
            console.error(error);
            process.exit(1);
        }

        console.log("HTTP server closed");
        process.exit(0);
    });
};

process.on("SIGINT", () => shutdown("SIGINT"));

process.on("SIGTERM", () => shutdown("SIGTERM"));