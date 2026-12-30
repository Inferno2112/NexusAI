import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import {
    randomBytes,
    createHash
} from "node:crypto";

import { z } from "zod";

import { env } from "../../config/env.js";
import { AUTH_CONFIG } from "../../config/auth.js";

// PASSWORD HASHING

export const hashPassword = async (
    password: string
): Promise<string> => {
    return bcrypt.hash(
        password,
        AUTH_CONFIG.BCRYPT_ROUNDS
    );
};

export const comparePassword = async (
    password: string,
    passwordHash: string
): Promise<boolean> => {
    return bcrypt.compare(
        password,
        passwordHash
    );
};

// ACCESS TOKEN

export const generateAccessToken = (
    userId: string,
    sessionId: string
): string => {
    return jwt.sign(
        {
            sid: sessionId
        },
        env.JWT_ACCESS_SECRET,
        {
            subject: userId,

            expiresIn:
                AUTH_CONFIG.ACCESS_TOKEN_TTL_SECONDS,

            issuer: AUTH_CONFIG.ISSUER,

            audience: AUTH_CONFIG.AUDIENCE,

            algorithm: "HS256"
        }
    );
};

const accessTokenSchema = z.object({
    sub: z.string().uuid(),
    sid: z.string().uuid(),
    exp: z.number(),
    iat: z.number()
});

export const verifyAccessToken = (
    token: string
) => {
    const decoded = jwt.verify(
        token,
        env.JWT_ACCESS_SECRET,
        {
            algorithms: ["HS256"],
            issuer: AUTH_CONFIG.ISSUER,
            audience: AUTH_CONFIG.AUDIENCE
        }
    );

    return accessTokenSchema.parse(decoded);
};

// REFRESH TOKEN

export const generateRefreshToken = (): string => {
    return randomBytes(32).toString("hex");
};

export const hashRefreshToken = (
    token: string
): string => {
    return createHash("sha256")
        .update(token)
        .digest("hex");
};