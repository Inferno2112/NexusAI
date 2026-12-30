import { and, eq } from "drizzle-orm";
import type { RequestHandler } from "express";
import { z } from "zod";
import { db } from "../../db/index.js";
import { memberships, organizations } from "../../db/schema/index.js";
import { AppError } from "../../utils/AppError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";

type Role = typeof memberships.$inferSelect.role;
type Context<Body> = {
    tx: Parameters<Parameters<typeof db.transaction>[0]>[0];
    organizationId: string;
    organization: typeof organizations.$inferSelect;
    role: Role;
    actorId: string;
    body: Body;
    params: Record<string, string>;
};

const permissions: Record<Role, readonly Role[]> = {
    member: ["owner", "admin", "member"],
    admin: ["owner", "admin"],
    owner: ["owner"]
};

export function scoped<Schema extends z.ZodType = z.ZodUndefined>(
    minimum: Role,
    message: string,
    action: (context: Context<z.output<Schema>>) => Promise<unknown>,
    schema?: Schema
): RequestHandler {
    return async (req, res) => {
        const params = z.record(z.string(), z.uuid().toLowerCase()).safeParse(req.params);
        if (!params.success) throw new AppError("Invalid resource ID", 400);
        const input = (schema ?? z.undefined()).safeParse(req.body);
        if (!input.success) {
            throw new AppError(input.error.issues.map(issue => issue.message).join(", "), 400);
        }
        const { organizationId } = params.data;
        const userId = req.user!.id;
        const read = req.method === "GET" || req.method === "HEAD";

        const result = await db.transaction(async tx => {
            // Serialize writes with membership changes. Recheck membership after waiting.
            const [organization] = await tx.select().from(organizations)
                .where(eq(organizations.id, organizationId))
                .for(read ? "share" : "update");
            const [membership] = await tx.select().from(memberships).where(and(
                eq(memberships.organizationId, organizationId),
                eq(memberships.userId, userId)
            ));
            if (!organization || !membership) throw new AppError("Organization not found", 404);
            const { role } = membership;
            if (!permissions[minimum].includes(role)) throw new AppError("Access denied", 403);

            return action({ tx, organizationId, organization, role, actorId: userId, body: input.data as z.output<Schema>, params: params.data });
        });

        const status = req.method === "POST" ? 201 : 200;
        res.status(status).json(new ApiResponse(status, message, result));
    };
}
