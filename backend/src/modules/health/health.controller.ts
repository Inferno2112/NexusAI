import type {
    Request,
    Response,
    NextFunction
} from "express";

import { getHealthStatus } from "./health.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { AppError } from "../../utils/AppError.js";

export const healthCheck = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {

    try {
        const health = await getHealthStatus();

        if (health.status === "unhealthy") {
            throw new AppError(
                "Database is unavailable",
                503
            );
        }

        res.status(200).json(
            new ApiResponse(
                200,
                "NexusAI API is running",
                health
            )
        );

    } catch (error) {
        next(error);
    }
};