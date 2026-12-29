import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";

import {
    db,
    connectDatabase,
    disconnectDatabase
} from "../db/index.js";

import { users } from "../db/schema/index.js";
import { env } from "../config/env.js";

const main = async () => {
    if (env.NODE_ENV !== "development") {
        console.error(
            "CRUD demo is only allowed in development"
        );

        process.exitCode = 1;
        return;
    }

    let demoUserId: string | undefined;

    try {
        await connectDatabase();

        // 1. CREATE
        const [createdUser] = await db
            .insert(users)
            .values({
                name: "Demo User",

                email: `demo-${randomUUID()}@example.com`,

                passwordHash: "NOT_A_REAL_PASSWORD_HASH",

                isActive: false
            })
            .returning({
                id: users.id,
                name: users.name,
                email: users.email
            });

        demoUserId = createdUser.id;

        console.log("Created:", createdUser);

        // 2. READ
        const [foundUser] = await db
            .select({
                id: users.id,
                name: users.name,
                email: users.email
            })
            .from(users)
            .where(
                eq(users.id, demoUserId)
            );

        console.log("Found:", foundUser);

        // 3. UPDATE
        const [updatedUser] = await db
            .update(users)
            .set({
                name: "Updated Demo User",
                updatedAt: new Date()
            })
            .where(
                eq(users.id, demoUserId)
            )
            .returning({
                id: users.id,
                name: users.name
            });

        console.log("Updated:", updatedUser);

        // 4. DELETE
        const [deletedUser] = await db
            .delete(users)
            .where(
                eq(users.id, demoUserId)
            )
            .returning({
                id: users.id
            });

        console.log("Deleted:", deletedUser);

        demoUserId = undefined;

        console.log("CRUD demo completed successfully");

    } catch (error) {
        console.error("CRUD demo failed:", error);

        process.exitCode = 1;

    } finally {
        try {
            if (demoUserId) {
                await db
                    .delete(users)
                    .where(
                        eq(users.id, demoUserId)
                    );
            }
        } catch (error) {
            console.error("Demo cleanup failed:", error);
            process.exitCode = 1;
        } finally {
            await disconnectDatabase();
        }
    }
};

void main();