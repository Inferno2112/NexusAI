import type {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";

export const errorHandler = (
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    if (res.headersSent) {
        next(err);
        return;
    }

    if (err instanceof SyntaxError && "type" in err && err.type === "entity.parse.failed") {
        err = new AppError("Invalid JSON body", 400);
    }

    const statusCode =
        err instanceof AppError
            ? err.statusCode
            : 500;

    const message =
        err instanceof AppError
            ? err.message
            : "Internal server error";

    if (statusCode >= 500) {
        console.error(err);
    }

    res.status(statusCode).json({
        success: false,
        statusCode,
        message,

        ...(env.NODE_ENV === "development" &&
            err instanceof Error && {
                stack: err.stack
            })
    });
};