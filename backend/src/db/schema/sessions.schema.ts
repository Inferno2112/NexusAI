import {
    pgTable,
    uuid,
    varchar,
    timestamp,
    index
} from "drizzle-orm/pg-core";

import { users } from "./users.schema.js";

export const sessions = pgTable(
    "sessions",
    {
        id: uuid("id")
            .defaultRandom()
            .primaryKey(),

        userId: uuid("user_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade"
            }),

        refreshTokenHash: varchar(
            "refresh_token_hash",
            { length: 64 }
        ).notNull().unique(),

        expiresAt: timestamp("expires_at", {
            withTimezone: true
        }).notNull(),

        revokedAt: timestamp("revoked_at", {
            withTimezone: true
        }),

        createdAt: timestamp("created_at", {
            withTimezone: true
        }).defaultNow().notNull(),

        lastUsedAt: timestamp("last_used_at", {
            withTimezone: true
        }).defaultNow().notNull()
    },
    (table) => [
        index("sessions_user_id_idx")
            .on(table.userId)
    ]
);

export type Session =
    typeof sessions.$inferSelect;

export type NewSession =
    typeof sessions.$inferInsert;