import { Router } from "express";
import METHODS, { CATEGORIES } from "../data/methods";
import SCENARIOS, { SCENARIO_CATEGORIES } from "../data/scenarios";

const methodsRouter = Router();

methodsRouter.get("/methods", (_req, res) => {
  res.json({ categories: CATEGORIES, methods: METHODS });
});

methodsRouter.get("/methods/:id", (req, res) => {
  const method = METHODS.find((m) => m.id === req.params.id);
  if (!method) {
    res.status(404).json({ error: "Метод не найден" });
    return;
  }
  res.json(method);
});

methodsRouter.get("/scenarios", (_req, res) => {
  res.json({ categories: SCENARIO_CATEGORIES, scenarios: SCENARIOS });
});

methodsRouter.get("/scenarios/:id", (req, res) => {
  const scenario = SCENARIOS.find((s) => s.id === req.params.id);
  if (!scenario) {
    res.status(404).json({ error: "Сценарий не найден" });
    return;
  }
  res.json(scenario);
});

export default methodsRouter;
