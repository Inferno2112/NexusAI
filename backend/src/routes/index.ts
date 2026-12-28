import { Router } from "express";

import healthRoutes from "../modules/health/health.routes.js";
import infoRoutes from "../modules/info/info.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/info", infoRoutes);

export default router;