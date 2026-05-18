import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const toolResultsTable = pgTable("tool_results", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  tool: text("tool").notNull(),
  title: text("title").notNull(),
  summary: text("summary"),
  result: text("result").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertToolResultSchema = createInsertSchema(toolResultsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertToolResult = z.infer<typeof insertToolResultSchema>;
export type ToolResult = typeof toolResultsTable.$inferSelect;
