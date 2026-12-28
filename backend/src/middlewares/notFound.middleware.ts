import type {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/AppError.js";

export const notFound = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    next(
        new AppError(
            `Route not found: ${req.method} ${req.path}`,
            404
        )
    );
};