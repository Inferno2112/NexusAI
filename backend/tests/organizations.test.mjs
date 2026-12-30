import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { users, sessions } from "../dist/db/schema/index.js";

Object.assign(process.env, {
    NODE_ENV: "test", APP_NAME: "test", JWT_ACCESS_SECRET: randomUUID().repeat(2),
    DATABASE_URL: "postgres://localhost:1/unused"
});

test("organization security", async t => {
    const client = new PGlite();
    t.after(() => client.close());
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: "./drizzle" });
    mock.module("../dist/db/index.js", { exports: { db } });
    const { default: app } = await import("../dist/app.js");
    const { generateAccessToken } = await import("../dist/modules/auth/auth.utils.js");
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    t.after(() => server.close());
    const base = "http://127.0.0.1:" + server.address().port + "/api/v1/organizations";

    async function account(name, role = "user") {
        const email = name + "@example.com";
        const [user] = await db.insert(users).values({ name, email, role, passwordHash: "unused" }).returning();
        const [session] = await db.insert(sessions).values({
            userId: user.id, refreshTokenHash: randomUUID(), expiresAt: new Date(Date.now() + 600000)
        }).returning();
        return { id: user.id, email, token: generateAccessToken(user.id, session.id) };
    }
    async function request(actor, method, path, expected, body) {
        const response = await fetch(base + path, {
            method, headers: { Authorization: "Bearer " + actor?.token, "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        const json = await response.json();
        assert.equal(response.status, expected, method + " " + path + " " + json.message);
        return json.data;
    }

    const owner = await account("owner");
    const admin = await account("admin");
    const member = await account("member");
    const outsider = await account("outsider", "admin");
    const create = async actor => "/" + (await request(actor, "POST", "", 201, { name: "Team" })).id;
    const a = await create(owner);
    const b = await create(outsider);
    const members = a + "/members";
    const spaces = a + "/workspaces";
    const name = { name: "Research" };

    await t.test("authentication, strict validation and tenant discovery", async () => {
        const malformed = await fetch(base, {
            method: "POST", headers: { "Content-Type": "application/json" }, body: "{"
        });
        assert.equal(malformed.status, 400);
        await request(null, "GET", "", 401);
        await request(owner, "GET", "/bad", 400);
        await request(owner, "POST", "", 400, { name: " " });
        await request(owner, "POST", spaces, 400, { ...name, organizationId: b.slice(1) });
        await request(outsider, "GET", a, 404);
        await request(outsider, "GET", members, 404);
        await request(outsider, "DELETE", a, 404);
        assert.deepEqual((await request(owner, "GET", "", 200)).map(x => "/" + x.id), [a]);
    });

    await t.test("owner protection and delegated membership", async () => {
        const invite = { email: admin.email, role: "admin" };
        await request(owner, "POST", members, 400, { ...invite, role: "owner" });
        await request(owner, "POST", members, 201, invite);
        await request(owner, "POST", members, 409, invite);
        await request(admin, "POST", members, 403, { ...invite, email: member.email });
        await request(admin, "POST", members, 201, { email: member.email });
        await request(owner, "DELETE", members + "/" + owner.id, 403);
        await request(owner, "PATCH", members + "/" + owner.id, 403, { role: "admin" });
        await request(admin, "DELETE", members + "/" + owner.id, 403);
        await request(member, "PATCH", members + "/" + member.id, 403, { role: "admin" });
        await request(member, "POST", spaces, 403, name);
        await request(admin, "PATCH", a, 403, name);
        const list = await request(member, "GET", members, 200);
        assert.equal(list.length, 3);
        assert.deepEqual(Object.keys(list[0]).sort(), ["joinedAt", "name", "role", "userId"]);
    });

    await t.test("workspace IDs and uniqueness are tenant scoped", async () => {
        const local = await request(admin, "POST", spaces, 201, name);
        await request(admin, "POST", spaces, 409, { name: "research" });
        const foreign = await request(outsider, "POST", b + "/workspaces", 201, name);
        const mixed = spaces + "/" + foreign.id;
        await request(owner, "GET", mixed, 404);
        await request(owner, "PATCH", mixed, 404, { name: "Changed" });
        await request(owner, "DELETE", mixed, 404);
        assert.deepEqual(await request(member, "GET", spaces, 200), [local]);
        await request(admin, "PATCH", spaces + "/" + local.id, 200, { name: "Notes" });
        await request(admin, "DELETE", spaces + "/" + local.id, 200);
    });

    await t.test("role and access changes apply to existing tokens", async () => {
        await request(owner, "PATCH", members + "/" + admin.id, 200, { role: "member" });
        await request(admin, "POST", spaces, 403, name);
        await request(owner, "DELETE", members + "/" + member.id, 200);
        await request(member, "GET", spaces, 404);
        await request(admin, "DELETE", members + "/" + admin.id, 200);
        await request(owner, "DELETE", a, 200);
        assert.equal((await request(outsider, "GET", b + "/workspaces", 200)).length, 1);
    });
});
