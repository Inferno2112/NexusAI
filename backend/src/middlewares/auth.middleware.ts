import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    eq,
    and,
    isNull,
    gt
} from "drizzle-orm";

import { db } from "../db/index.js";

import {
    users,
    sessions
} from "../db/schema/index.js";

import {
    verifyAccessToken
} from "../modules/auth/auth.utils.js";

import { AppError } from "../utils/AppError.js";

export const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {

    const authorization = req.headers.authorization;

    const match = authorization?.match(
        /^Bearer\s+(\S+)$/i
    );

    if (!match?.[1]) {
        next(new AppError(
            "Authentication required",
            401
        ));
        return;
    }

    let payload;

    try {
        payload = verifyAccessToken(match[1]);

    } catch {
        next(new AppError(
            "Invalid or expired access token",
            401
        ));
        return;
    }

    try {
        const [record] = await db
            .select({
                id: users.id,
                role: users.role,
                sessionId: sessions.id
            })
            .from(sessions)
            .innerJoin(
                users,
                eq(sessions.userId, users.id)
            )
            .where(
                and(
                    eq(sessions.id, payload.sid),
                    eq(users.id, payload.sub),
                    isNull(sessions.revokedAt),
                    gt(sessions.expiresAt, new Date()),
                    eq(users.isActive, true)
                )
            )
            .limit(1);

        if (!record) {
            throw new AppError(
                "Session is no longer active",
                401
            );
        }

        req.user = record;

        next();

    } catch (error) {
        next(error);
    }
};