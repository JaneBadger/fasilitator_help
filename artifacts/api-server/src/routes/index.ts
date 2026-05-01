import { Router, type IRouter } from "express";
import healthRouter from "./health";
import sessionRouter from "./session";
import authRouter from "./auth";
import methodsRouter from "./methods";
import lspRouter from "./lsp";
import questionsRouter from "./questions";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(methodsRouter);
router.use(lspRouter);
router.use(sessionRouter);
router.use(questionsRouter);
router.use(adminRouter);

export default router;
