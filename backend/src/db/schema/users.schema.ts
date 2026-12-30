import {
    pgTable,
    pgEnum,
    uuid,
    varchar,
    text,
    boolean,
    timestamp
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum(
    "user_role",
    ["user", "admin"]
);

export const users = pgTable("users", {
    id: uuid("id")
        .defaultRandom()
        .primaryKey(),

    name: varchar("name", {
        length: 100
    }).notNull(),

    email: varchar("email", {
        length: 255
    }).notNull().unique(),

    passwordHash: text("password_hash")
        .notNull(),

    avatarUrl: text("avatar_url"),

    role: userRoleEnum("role")
        .default("user")
        .notNull(),

    isActive: boolean("is_active")
        .default(true)
        .notNull(),

    createdAt: timestamp("created_at", {
        withTimezone: true
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
        withTimezone: true
    }).defaultNow().notNull()
});

export type User = typeof users.$inferSelect;

export type NewUser = typeof users.$inferInsert;

export type UserRole = User["role"];