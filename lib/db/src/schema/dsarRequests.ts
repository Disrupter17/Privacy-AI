import { pgTable, serial, text, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const dsarRequestsTable = pgTable("dsar_requests", {
  id: serial("id").primaryKey(),
  requesterName: text("requester_name").notNull(),
  requesterEmail: text("requester_email").notNull(),
  requestType: text("request_type").notNull(),
  details: text("details"),
  status: text("status").notNull().default("pending_verification"),
  otpCode: text("otp_code"),
  otpExpiry: timestamp("otp_expiry", { withTimezone: true }),
  identityVerified: boolean("identity_verified").notNull().default(false),
  connectorId: integer("connector_id"),
  queryResult: text("query_result"),
  approverId: text("approver_id"),
  approverNotes: text("approver_notes"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
});

export type DsarRequest = typeof dsarRequestsTable.$inferSelect;
