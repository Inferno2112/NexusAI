import { Router } from "express";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index.js";
import { memberships, organizations, users, workspaces } from "../../db/schema/index.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { AppError } from "../../utils/AppError.js";
import { scoped } from "./organizations.access.js";

const router = Router();
router.use(authenticate);

const named = z.strictObject({
    name: z.string().trim().min(1).max(100).regex(/^[^\x00-\x1f\x7f]+$/)
});
const role = z.enum(["admin", "member"]);
const addMember = z.strictObject({
    email: z.string().trim().toLowerCase().email().max(255),
    role: role.default("member")
});
const changeRole = z.strictObject({ role });

router.get("/", async (req, res) => {
    const rows = await db.select({
        id: organizations.id, name: organizations.name, role: memberships.role
    }).from(memberships).innerJoin(organizations, eq(organizations.id, memberships.organizationId))
        .where(eq(memberships.userId, req.user!.id)).orderBy(organizations.createdAt);
    res.json(new ApiResponse(200, "Organizations", rows));
});

router.post("/", validate(named), async (req, res) => {
    const organization = await db.transaction(async tx => {
        const [row] = await tx.insert(organizations).values({ name: req.body.name }).returning();
        await tx.insert(memberships).values({
            organizationId: row.id, userId: req.user!.id, role: "owner"
        });
        return { ...row, role: "owner" };
    });
    res.status(201).json(new ApiResponse(201, "Organization created", organization));
});

const org = "/:organizationId";
const members = org + "/members";
const member = members + "/:userId";
const spaces = org + "/workspaces";
const space = spaces + "/:workspaceId";

router.get(org, scoped("member", "Organization", async ({ organization, role }) =>
    ({ ...organization, role })
));

router.patch(org, scoped("owner", "Organization renamed", async ({ tx, organizationId, body }) => {
    const [row] = await tx.update(organizations).set({ name: body.name })
        .where(eq(organizations.id, organizationId)).returning();
    return row;
}, named));

router.delete(org, scoped("owner", "Organization deleted", async ({ tx, organizationId }) => {
    await tx.delete(organizations).where(eq(organizations.id, organizationId));
    return null;
}));

router.get(members, scoped("member", "Members", async ({ tx, organizationId }) =>
    tx.select({
        userId: users.id, name: users.name, role: memberships.role, joinedAt: memberships.joinedAt
    }).from(memberships).innerJoin(users, eq(users.id, memberships.userId))
        .where(eq(memberships.organizationId, organizationId)).orderBy(memberships.joinedAt)
));

router.post(members, scoped("admin", "Member added", async ({ tx, organizationId, role, body }) => {
    if (role !== "owner" && body.role !== "member") throw new AppError("Access denied", 403);
    const [user] = await tx.select({ id: users.id }).from(users)
        .where(and(eq(users.email, body.email), eq(users.isActive, true)));
    if (!user) throw new AppError("Active account not found", 404);
    const [row] = await tx.insert(memberships).values({
        organizationId, userId: user.id, role: body.role
    }).onConflictDoNothing().returning();
    if (!row) throw new AppError("Already a member", 409);
    return row;
}, addMember));

const targetMember = (organizationId: string, userId: string) => and(
    eq(memberships.organizationId, organizationId), eq(memberships.userId, userId)
);

router.patch(member, scoped("owner", "Role updated", async ({ tx, organizationId, params, body }) => {
    const target = targetMember(organizationId, params.userId);
    const [current] = await tx.select().from(memberships).where(target);
    if (!current) throw new AppError("Member not found", 404);
    if (current.role === "owner") throw new AppError("Cannot change owner role", 403);
    const [row] = await tx.update(memberships).set({ role: body.role }).where(target).returning();
    return row;
}, changeRole));

router.delete(member, scoped("member", "Membership removed", async ({ tx, organizationId, params, role, actorId }) => {
    const target = targetMember(organizationId, params.userId);
    const [current] = await tx.select().from(memberships).where(target);
    if (!current) throw new AppError("Member not found", 404);
    const canRemove = actorId === current.userId || role === "owner" ||
        (role === "admin" && current.role === "member");
    if (!canRemove || current.role === "owner") throw new AppError("Access denied", 403);
    await tx.delete(memberships).where(target);
    return null;
}));

router.get(spaces, scoped("member", "Workspaces", async ({ tx, organizationId }) =>
    tx.select().from(workspaces).where(eq(workspaces.organizationId, organizationId))
        .orderBy(workspaces.name)
));

router.post(spaces, scoped("admin", "Workspace created", async ({ tx, organizationId, body }) => {
    const [row] = await tx.insert(workspaces).values({ organizationId, name: body.name })
        .onConflictDoNothing().returning();
    if (!row) throw new AppError("Workspace name already exists", 409);
    return row;
}, named));

const targetSpace = (organizationId: string, workspaceId: string) => and(
    eq(workspaces.organizationId, organizationId), eq(workspaces.id, workspaceId)
);

router.get(space, scoped("member", "Workspace", async ({ tx, organizationId, params }) => {
    const [row] = await tx.select().from(workspaces)
        .where(targetSpace(organizationId, params.workspaceId));
    if (!row) throw new AppError("Workspace not found", 404);
    return row;
}));

router.patch(space, scoped("admin", "Workspace renamed", async ({ tx, organizationId, params, body }) => {
    try {
        const [row] = await tx.update(workspaces).set({ name: body.name })
            .where(targetSpace(organizationId, params.workspaceId)).returning();
        if (!row) throw new AppError("Workspace not found", 404);
        return row;
    } catch (error) {
        if (error instanceof Error && (error.cause as { code?: string })?.code === "23505") {
            throw new AppError("Workspace name already exists", 409);
        }
        throw error;
    }
}, named));

router.delete(space, scoped("admin", "Workspace deleted", async ({ tx, organizationId, params }) => {
    const [row] = await tx.delete(workspaces)
        .where(targetSpace(organizationId, params.workspaceId)).returning();
    if (!row) throw new AppError("Workspace not found", 404);
    return null;
}));

export default router;
