import {
    eq,
    and,
    gt,
    isNull
} from "drizzle-orm";

import { db } from "../../db/index.js";

import {
    users,
    sessions
} from "../../db/schema/index.js";

import { AppError } from "../../utils/AppError.js";
import { AUTH_CONFIG } from "../../config/auth.js";

import type {
    RegisterInput,
    LoginInput
} from "./auth.validation.js";

import {
    hashPassword,
    comparePassword,
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken
} from "./auth.utils.js";

const publicUserFields = {
    id: users.id,
    name: users.name,
    email: users.email,
    avatarUrl: users.avatarUrl,
    role: users.role,
    createdAt: users.createdAt
};

export const listActiveSessions = async (
    userId: string,
    currentSessionId: string
) => {
    const active = await db.select({
        id: sessions.id,
        createdAt: sessions.createdAt,
        lastUsedAt: sessions.lastUsedAt,
        expiresAt: sessions.expiresAt
    })
        .from(sessions)
        .where(and(
            eq(sessions.userId, userId),
            isNull(sessions.revokedAt),
            gt(sessions.expiresAt, new Date())
        ));

    return active.map(session => ({
        ...session,
        isCurrent: session.id === currentSessionId
    }));
};

export const registerUser = async (
    input: RegisterInput
) => {
    const [existingUser] = await db
        .select({
            id: users.id
        })
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

    if (existingUser) {
        throw new AppError(
            "Email is already registered",
            409
        );
    }

    const passwordHash = await hashPassword(
        input.password
    );

    try {
        const [user] = await db
            .insert(users)
            .values({
                name: input.name,
                email: input.email,
                passwordHash
            })
            .returning(publicUserFields);

        if (!user) {
            throw new AppError(
                "Unable to create user",
                500
            );
        }

        return user;

    } catch (error) {
        // Drizzle may wrap the PostgreSQL error.
        const dbError = error as {
            code?: string;
            cause?: { code?: string };
        };

        if (
            dbError.code === "23505" ||
            dbError.cause?.code === "23505"
        ) {
            throw new AppError(
                "Email is already registered",
                409
            );
        }

        throw error;
    }
};

export const loginUser = async (
    input: LoginInput
) => {
    const [user] = await db
        .select({
            ...publicUserFields,
            passwordHash: users.passwordHash,
            isActive: users.isActive
        })
        .from(users)
        .where(eq(users.email, input.email))
        .limit(1);

    if (!user || !user.isActive) {
        throw new AppError(
            "Invalid email or password",
            401
        );
    }

    const passwordMatches = await comparePassword(
        input.password,
        user.passwordHash
    );

    if (!passwordMatches) {
        throw new AppError(
            "Invalid email or password",
            401
        );
    }

    const refreshToken = generateRefreshToken();

    const refreshTokenHash = hashRefreshToken(
        refreshToken
    );

    const expiresAt = new Date(
        Date.now() +
        AUTH_CONFIG.REFRESH_TOKEN_TTL_MS
    );

    const [session] = await db
        .insert(sessions)
        .values({
            userId: user.id,
            refreshTokenHash,
            expiresAt
        })
        .returning({
            id: sessions.id
        });

    if (!session) {
        throw new AppError(
            "Unable to create session",
            500
        );
    }

    const accessToken = generateAccessToken(
        user.id,
        session.id
    );

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            avatarUrl: user.avatarUrl,
            role: user.role,
            createdAt: user.createdAt
        },
        accessToken,
        refreshToken,
        expiresAt
    };
};

export const refreshSession = async (
    refreshToken: string
) => {
    const oldTokenHash = hashRefreshToken(
        refreshToken
    );

    return db.transaction(async (tx) => {
        const now = new Date();

        const [record] = await tx
            .select({
                sessionId: sessions.id,
                expiresAt: sessions.expiresAt,
                user: publicUserFields
            })
            .from(sessions)
            .innerJoin(
                users,
                eq(sessions.userId, users.id)
            )
            .where(
                and(
                    eq(
                        sessions.refreshTokenHash,
                        oldTokenHash
                    ),
                    isNull(sessions.revokedAt),
                    gt(sessions.expiresAt, now),
                    eq(users.isActive, true)
                )
            )
            .limit(1);

        if (!record) {
            throw new AppError(
                "Invalid or expired session",
                401
            );
        }

        const newRefreshToken =
            generateRefreshToken();

        const newTokenHash =
            hashRefreshToken(newRefreshToken);

        const [rotatedSession] = await tx
            .update(sessions)
            .set({
                refreshTokenHash: newTokenHash,
                lastUsedAt: now
            })
            .where(
                and(
                    eq(
                        sessions.id,
                        record.sessionId
                    ),
                    eq(
                        sessions.refreshTokenHash,
                        oldTokenHash
                    ),
                    isNull(sessions.revokedAt),
                    gt(sessions.expiresAt, now)
                )
            )
            .returning({
                id: sessions.id
            });

        if (!rotatedSession) {
            throw new AppError(
                "Session is no longer valid",
                401
            );
        }

        const accessToken = generateAccessToken(
            record.user.id,
            record.sessionId
        );

        return {
            user: record.user,
            accessToken,
            refreshToken: newRefreshToken,
            expiresAt: record.expiresAt
        };
    });
};

export const logoutUser = async (
    refreshToken: string
): Promise<void> => {
    const tokenHash = hashRefreshToken(
        refreshToken
    );

    await db
        .update(sessions)
        .set({
            revokedAt: new Date()
        })
        .where(
            and(
                eq(
                    sessions.refreshTokenHash,
                    tokenHash
                ),
                isNull(sessions.revokedAt)
            )
        );
};

export const logoutAllSessions = async (
    userId: string
): Promise<void> => {
    await db
        .update(sessions)
        .set({
            revokedAt: new Date()
        })
        .where(
            and(
                eq(sessions.userId, userId),
                isNull(sessions.revokedAt)
            )
        );
};

export const getCurrentUser = async (
    userId: string
) => {
    const [user] = await db
        .select(publicUserFields)
        .from(users)
        .where(
            and(
                eq(users.id, userId),
                eq(users.isActive, true)
            )
        )
        .limit(1);

    if (!user) {
        throw new AppError(
            "User not found",
            404
        );
    }

    return user;
};