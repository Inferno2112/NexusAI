import type {
    Request,
    Response,
    NextFunction,
    CookieOptions
} from "express";

import * as authService from "./auth.service.js";

import { env } from "../../config/env.js";
import { AUTH_CONFIG } from "../../config/auth.js";

import { ApiResponse } from "../../utils/ApiResponse.js";
import { AppError } from "../../utils/AppError.js";

const cookieOptions: CookieOptions = {
    httpOnly: true,

    secure: env.NODE_ENV === "production",

    sameSite: "strict",

    path: "/api/v1/auth"
};

const setRefreshCookie = (
    res: Response,
    token: string,
    expiresAt: Date
) => {
    res.cookie(
        AUTH_CONFIG.REFRESH_COOKIE_NAME,
        token,
        {
            ...cookieOptions,
            expires: expiresAt
        }
    );
};

const clearRefreshCookie = (res: Response) => {
    res.clearCookie(
        AUTH_CONFIG.REFRESH_COOKIE_NAME,
        cookieOptions
    );
};

const readRefreshCookie = (req: Request) => {
    const token =
        req.cookies?.[AUTH_CONFIG.REFRESH_COOKIE_NAME];

    return typeof token === "string" &&
        /^[a-f0-9]{64}$/.test(token)
        ? token
        : undefined;
};

// REGISTER

export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const user = await authService.registerUser(
            req.body
        );

        res.status(201).json(
            new ApiResponse(
                201,
                "Registration successful",
                user
            )
        );

    } catch (error) {
        next(error);
    }
};

// LOGIN

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await authService.loginUser(
            req.body
        );

        setRefreshCookie(
            res,
            result.refreshToken,
            result.expiresAt
        );

        res.status(200).json(
            new ApiResponse(
                200,
                "Login successful",
                {
                    user: result.user,
                    accessToken: result.accessToken
                }
            )
        );

    } catch (error) {
        next(error);
    }
};

// REFRESH

export const refresh = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = readRefreshCookie(req);

        if (!token) {
            throw new AppError(
                "Refresh token required",
                401
            );
        }

        const result =
            await authService.refreshSession(token);

        setRefreshCookie(
            res,
            result.refreshToken,
            result.expiresAt
        );

        res.status(200).json(
            new ApiResponse(
                200,
                "Session refreshed",
                {
                    user: result.user,
                    accessToken: result.accessToken
                }
            )
        );

    } catch (error) {
        next(error);
    }
};

// LOGOUT

export const logout = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = readRefreshCookie(req);

        if (token) {
            await authService.logoutUser(token);
        }

        clearRefreshCookie(res);

        res.status(200).json(
            new ApiResponse(
                200,
                "Logout successful",
                null
            )
        );

    } catch (error) {
        next(error);
    }
};

// LOGOUT ALL DEVICES

export const logoutAll = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        await authService.logoutAllSessions(
            req.user!.id
        );

        clearRefreshCookie(res);

        res.status(200).json(
            new ApiResponse(
                200,
                "All sessions revoked",
                null
            )
        );

    } catch (error) {
        next(error);
    }
};

export const listSessions = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { id, sessionId } = req.user!;
        const sessions = await authService.listActiveSessions(id, sessionId);
        res.json(new ApiResponse(200, "Active sessions retrieved", sessions));
    } catch (error) {
        next(error);
    }
};

// CURRENT USER

export const me = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const user =
            await authService.getCurrentUser(
                req.user!.id
            );

        res.status(200).json(
            new ApiResponse(
                200,
                "User retrieved",
                user
            )
        );

    } catch (error) {
        next(error);
    }
};