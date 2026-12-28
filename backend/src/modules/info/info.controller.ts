import type { Request, Response } from "express";
import { getAppInfo } from "./info.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";

export const infoController = (
    req: Request,
    res: Response
): void => {
    const info = getAppInfo();

    res.status(200).json(
        new ApiResponse(
            200,
            "Application information",
            info
        )
    );
};