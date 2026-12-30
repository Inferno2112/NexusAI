import { sql } from "drizzle-orm";
import {
    index, pgEnum, pgTable, primaryKey, timestamp, uniqueIndex, uuid, varchar
} from "drizzle-orm/pg-core";
import { users } from "./users.schema.js";

export const organizationRole = pgEnum("organization_role", ["owner", "admin", "member"]);

const resourceColumns = () => ({
    id: uuid("id").defaultRandom().primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

export const organizations = pgTable("organizations", resourceColumns());

const organizationId = () => uuid("organization_id").notNull()
    .references(() => organizations.id, { onDelete: "cascade" });

export const memberships = pgTable("organization_members", {
    organizationId: organizationId(),
    userId: uuid("user_id").notNull().references(() => users.id),
    role: organizationRole("role").notNull().default("member"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull()
}, table => [
    primaryKey({ columns: [table.organizationId, table.userId] }),
    index("members_by_user").on(table.userId),
    uniqueIndex("one_owner_per_organization").on(table.organizationId)
        .where(sql`${table.role} = 'owner'`)
]);

export const workspaces = pgTable("workspaces", {
    ...resourceColumns(),
    organizationId: organizationId()
}, table => [
    uniqueIndex("workspace_name_per_organization")
        .on(table.organizationId, sql`lower(${table.name})`)
]);
