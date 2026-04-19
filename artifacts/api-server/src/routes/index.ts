import { Router, type IRouter } from "express";
import healthRouter from "./health";
import billingRouter from "./billing";
import accountRouter from "./account";

const router: IRouter = Router();

router.use(healthRouter);
router.use(billingRouter);
router.use(accountRouter);

export default router;
