import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const dbConnectorsTable = pgTable("db_connectors", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  host: text("host"),
  port: integer("port"),
  database: text("database"),
  username: text("username"),
  password: text("password"),
  restUrl: text("rest_url"),
  restHeaders: text("rest_headers"),
  defaultQuery: text("default_query"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DbConnector = typeof dbConnectorsTable.$inferSelect;
