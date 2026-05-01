import { Router } from "express";
import { db, usersTable, sessionsTable, pageVisitsTable } from "@workspace/db";
import { desc, count, sql } from "drizzle-orm";

const adminRouter = Router();

function requireAdmin(req: any, res: any, next: any) {
  if (!req.session.userId || !req.session.isAdmin) {
    res.status(403).json({ error: "Доступ запрещён" });
    return;
  }
  next();
}

adminRouter.get("/admin/stats", requireAdmin, async (req, res) => {
  const [{ total: totalUsers }] = await db.select({ total: count() }).from(usersTable);
  const [{ total: totalSessions }] = await db.select({ total: count() }).from(sessionsTable);
  const [{ total: totalVisits }] = await db.select({ total: count() }).from(pageVisitsTable);

  const visitsByPage = await db
    .select({ page: pageVisitsTable.page, visits: count() })
    .from(pageVisitsTable)
    .groupBy(pageVisitsTable.page)
    .orderBy(desc(count()));

  const recentVisits = await db
    .select()
    .from(pageVisitsTable)
    .orderBy(desc(pageVisitsTable.visitedAt))
    .limit(20);

  res.json({ totalUsers, totalSessions, totalVisits, visitsByPage, recentVisits });
});

adminRouter.get("/admin/users", requireAdmin, async (req, res) => {
  const users = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
      company: usersTable.company,
      department: usersTable.department,
      role: usersTable.role,
      isAdmin: usersTable.isAdmin,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .orderBy(desc(usersTable.createdAt));
  res.json({ users });
});

adminRouter.get("/admin/sessions", requireAdmin, async (req, res) => {
  const sessions = await db
    .select({
      id: sessionsTable.id,
      title: sessionsTable.title,
      createdAt: sessionsTable.createdAt,
      userId: sessionsTable.userId,
      structure: sessionsTable.structure,
    })
    .from(sessionsTable)
    .orderBy(desc(sessionsTable.createdAt))
    .limit(100);
  res.json({ sessions });
});

export default adminRouter;
