import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import farmsRouter from "./farms";
import advisoriesRouter from "./advisories";
import followupsRouter from "./followups";
import cropsRouter from "./crops";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(farmsRouter);
router.use(advisoriesRouter);
router.use(followupsRouter);
router.use(cropsRouter);
router.use(dashboardRouter);

export default router;
