import type {
    Request,
    Response,
    NextFunction
} from "express";

import type {
    UserRole
} from "../db/schema/users.schema.js";

import { AppError } from "../utils/AppError.js";

export const authorize = (
    ...allowedRoles: UserRole[]
) => {
    return (
        req: Request,
        res: Response,
        next: NextFunction
    ): void => {

        if (!req.user) {
            next(new AppError(
                "Authentication required",
                401
            ));
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            next(new AppError(
                "Insufficient permissions",
                403
            ));
            return;
        }

        next();
    };
};