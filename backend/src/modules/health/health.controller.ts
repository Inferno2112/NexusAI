import type {
    Request,
    Response
} from "express";

import { getHealthStatus } from "./health.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";

export const healthCheck = (
    req: Request,
    res: Response
): void => {

    const health = getHealthStatus();

    res.status(200).json(
        new ApiResponse(
            200,
            "NexusAI API is running",
            health
        )
    );
};