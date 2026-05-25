import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable, pageVisitsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const authRouter = Router();

authRouter.post("/auth/register", async (req, res) => {
  const { name, email, password, company, department, role } = req.body as {
    name?: string; email?: string; password?: string;
    company?: string; department?: string; role?: string;
  };

  if (!name || !email || !password) {
    res.status(400).json({ error: "Заполните все обязательные поля" });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: "Пароль должен быть не менее 6 символов" });
    return;
  }

  const existing = await db.select().from(usersTable)
    .where(eq(usersTable.email, email.toLowerCase())).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Пользователь с таким email уже существует" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [user] = await db.insert(usersTable)
    .values({ name, email: email.toLowerCase(), passwordHash, company, department, role })
    .returning();

  req.session.userId = user.id;
  req.session.userName = user.name;
  req.session.userEmail = user.email;
  req.session.isAdmin = user.isAdmin;

  req.session.save((err) => {
    if (err) { res.status(500).json({ error: "Ошибка сессии" }); return; }
    res.json({
      id: user.id, name: user.name, email: user.email,
      company: user.company, department: user.department, role: user.role,
      isAdmin: user.isAdmin,
    });
  });
});

authRouter.post("/auth/login", async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: "Введите email и пароль" });
    return;
  }

  const [user] = await db.select().from(usersTable)
    .where(eq(usersTable.email, email.toLowerCase())).limit(1);
  if (!user) {
    res.status(401).json({ error: "Неверный email или пароль" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Неверный email или пароль" });
    return;
  }

  req.session.userId = user.id;
  req.session.userName = user.name;
  req.session.userEmail = user.email;
  req.session.isAdmin = user.isAdmin;

  req.session.save((err) => {
    if (err) { res.status(500).json({ error: "Ошибка сессии" }); return; }
    res.json({
      id: user.id, name: user.name, email: user.email,
      company: user.company, department: user.department, role: user.role,
      isAdmin: user.isAdmin,
    });
  });
});

authRouter.post("/auth/admin-login", (req, res) => {
  const { key } = req.body as { key?: string };
  const ADMIN_KEY = process.env.ADMIN_KEY ?? "165Adepah";
  if (!key || key !== ADMIN_KEY) {
    res.status(401).json({ error: "Неверный ключ доступа" });
    return;
  }
  req.session.isAdmin = true;
  req.session.userId = req.session.userId ?? undefined;
  req.session.userName = req.session.userName ?? "Администратор";
  req.session.userEmail = req.session.userEmail ?? "admin@system";
  req.session.save((err) => {
    if (err) { res.status(500).json({ error: "Ошибка сессии" }); return; }
    res.json({ ok: true, isAdmin: true });
  });
});

authRouter.post("/auth/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

authRouter.get("/auth/me", async (req, res) => {
  if (req.session.isAdmin && !req.session.userId) {
    res.json({
      id: 0, name: "Администратор", email: "admin@system",
      company: null, department: null, role: "admin", isAdmin: true,
    });
    return;
  }
  if (!req.session.userId) {
    res.status(401).json({ error: "Не авторизован" });
    return;
  }
  const [user] = await db.select().from(usersTable)
    .where(eq(usersTable.id, req.session.userId)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Не авторизован" });
    return;
  }
  res.json({
    id: user.id, name: user.name, email: user.email,
    company: user.company, department: user.department, role: user.role,
    isAdmin: user.isAdmin,
  });
});

authRouter.post("/auth/track-visit", async (req, res) => {
  const { page } = req.body as { page?: string };
  if (!page) { res.json({ ok: true }); return; }
  try {
    await db.insert(pageVisitsTable).values({ userId: req.session.userId ?? null, page });
  } catch {}
  res.json({ ok: true });
});

export default authRouter;
