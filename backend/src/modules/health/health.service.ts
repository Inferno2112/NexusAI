import { sql } from "drizzle-orm";

import { env } from "../../config/env.js";
import { db } from "../../db/index.js";

export const getHealthStatus = async () => {
    let databaseStatus: "connected" | "disconnected" =
        "disconnected";

    try {
        await db.execute(sql`SELECT 1`);

        databaseStatus = "connected";

    } catch {
        databaseStatus = "disconnected";
    }

    return {
        status: databaseStatus === "connected"
            ? "healthy"
            : "unhealthy",

        service: `${env.APP_NAME} Backend`,

        database: databaseStatus,

        uptime: process.uptime(),

        timestamp: new Date().toISOString()
    };
};