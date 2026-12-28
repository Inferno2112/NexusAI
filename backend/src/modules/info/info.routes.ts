import { Router } from "express";
import { infoController } from "./info.controller.js";

const router = Router();

router.get("/", infoController);

export default router;