import organizationRoutes from "../modules/organizations/organizations.routes.js";
import { Router } from "express";

import healthRoutes from "../modules/health/health.routes.js";
import infoRoutes from "../modules/info/info.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";

const router = Router();

router.use("/health", healthRoutes);

router.use("/info", infoRoutes);

router.use("/auth", authRoutes);

router.use("/organizations", organizationRoutes);

export default router;