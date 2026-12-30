import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import * as controller from "./auth.controller.js";

import {
    registerSchema,
    loginSchema
} from "./auth.validation.js";

import { validate } from "../../middlewares/validate.middleware.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/authorize.middleware.js";

import { ApiResponse } from "../../utils/ApiResponse.js";
import { AppError } from "../../utils/AppError.js";

const router = Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    limit: 20,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    handler: (req, res, next) => {
        next(new AppError(
            "Too many authentication requests",
            429
        ));
    }
});

router.post(
    "/register",
    authLimiter,
    validate(registerSchema),
    controller.register
);

router.post(
    "/login",
    authLimiter,
    validate(loginSchema),
    controller.login
);

router.post(
    "/refresh",
    controller.refresh
);

router.post(
    "/logout",
    controller.logout
);

router.post(
    "/logout-all",
    authenticate,
    controller.logoutAll
);

router.get(
    "/sessions",
    authenticate,
    controller.listSessions
);

router.get(
    "/me",
    authenticate,
    controller.me
);

router.get(
    "/admin-check",
    authenticate,
    authorize("admin"),
    (req, res) => {
        res.status(200).json(
            new ApiResponse(
                200,
                "Admin access granted",
                null
            )
        );
    }
);

export default router;