import { Router, type IRouter } from "express";
import healthRouter from "./health";
import aiRouter from "./ai";
import historyRouter from "./history";
import dsarRouter from "./dsar";

const router: IRouter = Router();

router.use(healthRouter);
router.use(aiRouter);
router.use(historyRouter);
router.use(dsarRouter);

export default router;
