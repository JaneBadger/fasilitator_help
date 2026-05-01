import { pgTable, serial, text, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

const SessionBlockSchema = z.object({
  id: z.string(),
  title: z.string(),
  framework: z.string(),
  duration: z.string(),
  purpose: z.string(),
  participants: z.string(),
  instructions: z.string(),
  materials: z.array(z.string()),
  color: z.string(),
  icon: z.string(),
});

const SessionStructureSchema = z.object({
  title: z.string(),
  goal: z.string(),
  totalDuration: z.string(),
  participants: z.string(),
  blocks: z.array(SessionBlockSchema),
});

export const sessionsTable = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  title: text("title").notNull(),
  briefTranscription: text("brief_transcription").notNull(),
  brief: text("brief").notNull(),
  sessionWishes: text("session_wishes").notNull(),
  structure: jsonb("structure").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSessionSchema = createInsertSchema(sessionsTable).omit({ id: true, createdAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessionsTable.$inferSelect;

export { SessionBlockSchema, SessionStructureSchema };
