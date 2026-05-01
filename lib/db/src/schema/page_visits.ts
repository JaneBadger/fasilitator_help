import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";

export const pageVisitsTable = pgTable("page_visits", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  page: text("page").notNull(),
  visitedAt: timestamp("visited_at", { withTimezone: true }).defaultNow().notNull(),
});

export type PageVisit = typeof pageVisitsTable.$inferSelect;
