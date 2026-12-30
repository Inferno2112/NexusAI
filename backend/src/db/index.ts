import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";

import { env } from "../config/env.js";
import * as schema from "./schema/index.js";

const { Pool } = pg;

export const pool = new Pool({
    connectionString: env.DATABASE_URL,

    max: 10,

    idleTimeoutMillis: 30000,

    connectionTimeoutMillis: 10000
});

pool.on("error", (error) => {
    console.error(
        "Unexpected PostgreSQL pool error:",
        error.message
    );
});

export const db = drizzle(pool, {
    schema
});

export const connectDatabase = async (): Promise<void> => {
    await db.execute(sql`SELECT 1`);

    console.log("PostgreSQL connected successfully");
};

export const disconnectDatabase = async (): Promise<void> => {
    await pool.end();

    console.log("PostgreSQL connection pool closed");
};

