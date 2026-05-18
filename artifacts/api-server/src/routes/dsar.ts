import { Router } from "express";
import { getAuth } from "@clerk/express";
import crypto from "crypto";
import pg from "pg";
import { db, dsarRequestsTable, dbConnectorsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { sendOtpEmail, sendFulfillmentEmail, sendDenialEmail } from "../lib/email";

const router = Router();

function isApprover(userId: string | undefined | null): boolean {
  if (!userId) return false;
  const approvers = (process.env.APPROVER_USER_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  return approvers.includes(userId);
}

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

// POST /api/dsar/submit — anyone can submit
router.post("/dsar/submit", async (req: any, res) => {
  const { requesterName, requesterEmail, requestType, details } = req.body as {
    requesterName: string;
    requesterEmail: string;
    requestType: string;
    details?: string;
  };

  if (!requesterName || !requesterEmail || !requestType) {
    res.status(400).json({ error: "requesterName, requesterEmail, and requestType are required" });
    return;
  }

  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);

  try {
    const [row] = await db
      .insert(dsarRequestsTable)
      .values({
        requesterName,
        requesterEmail,
        requestType,
        details: details ?? null,
        status: "pending_verification",
        otpCode: otpHash,
        otpExpiry,
      })
      .returning();

    const emailSent = await sendOtpEmail(requesterEmail, requesterName, otp, requestType);

    res.status(201).json({
      id: row.id,
      status: row.status,
      emailSent,
      // Return OTP in dev mode when SMTP not configured
      ...(emailSent ? {} : { devOtp: otp }),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to submit DSAR");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/dsar/verify-otp — verify the 6-digit code
router.post("/dsar/verify-otp", async (req: any, res) => {
  const { requestId, otp } = req.body as { requestId: number; otp: string };

  if (!requestId || !otp) {
    res.status(400).json({ error: "requestId and otp are required" });
    return;
  }

  try {
    const [request] = await db
      .select()
      .from(dsarRequestsTable)
      .where(eq(dsarRequestsTable.id, requestId));

    if (!request) {
      res.status(404).json({ error: "Request not found" });
      return;
    }

    if (request.identityVerified) {
      res.json({ success: true, status: request.status });
      return;
    }

    if (!request.otpCode || !request.otpExpiry) {
      res.status(400).json({ error: "No OTP on record" });
      return;
    }

    if (new Date() > new Date(request.otpExpiry)) {
      res.status(400).json({ error: "OTP has expired. Please resubmit your request." });
      return;
    }

    const inputHash = hashOtp(otp.trim());
    if (inputHash !== request.otpCode) {
      res.status(400).json({ error: "Invalid OTP code" });
      return;
    }

    await db
      .update(dsarRequestsTable)
      .set({ identityVerified: true, status: "pending_approval" })
      .where(eq(dsarRequestsTable.id, requestId));

    res.json({ success: true, status: "pending_approval" });
  } catch (err) {
    req.log.error({ err }, "OTP verify error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/dsar/resend-otp — resend OTP
router.post("/dsar/resend-otp", async (req: any, res) => {
  const { requestId } = req.body as { requestId: number };
  if (!requestId) {
    res.status(400).json({ error: "requestId is required" });
    return;
  }

  try {
    const [request] = await db
      .select()
      .from(dsarRequestsTable)
      .where(eq(dsarRequestsTable.id, requestId));

    if (!request) {
      res.status(404).json({ error: "Request not found" });
      return;
    }

    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);

    await db
      .update(dsarRequestsTable)
      .set({ otpCode: otpHash, otpExpiry })
      .where(eq(dsarRequestsTable.id, requestId));

    const emailSent = await sendOtpEmail(
      request.requesterEmail,
      request.requesterName,
      otp,
      request.requestType
    );

    res.json({ emailSent, ...(emailSent ? {} : { devOtp: otp }) });
  } catch (err) {
    req.log.error({ err }, "Resend OTP error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dsar/requests — approver only: list all requests
router.get("/dsar/requests", async (req: any, res) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!isApprover(auth.userId)) {
    res.status(403).json({ error: "Forbidden: approver access required" });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(dsarRequestsTable)
      .orderBy(desc(dsarRequestsTable.submittedAt));
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "List DSAR requests error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dsar/request/:id — get a single request (approver or requester)
router.get("/dsar/request/:id", async (req: any, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    const [row] = await db
      .select()
      .from(dsarRequestsTable)
      .where(eq(dsarRequestsTable.id, id));

    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    // Strip sensitive OTP before returning
    const { otpCode, ...safe } = row;
    res.json(safe);
  } catch (err) {
    req.log.error({ err }, "Get DSAR request error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/dsar/requests/:id/approve — approver approves + runs connector query
router.post("/dsar/requests/:id/approve", async (req: any, res) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!isApprover(auth.userId)) {
    res.status(403).json({ error: "Forbidden: approver access required" });
    return;
  }

  const id = parseInt(req.params.id, 10);
  const { connectorId, notes } = req.body as { connectorId?: number; notes?: string };

  try {
    const [request] = await db
      .select()
      .from(dsarRequestsTable)
      .where(eq(dsarRequestsTable.id, id));

    if (!request) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    let queryResult: string | null = null;

    // If a connector is specified, run the query
    if (connectorId) {
      const [connector] = await db
        .select()
        .from(dbConnectorsTable)
        .where(eq(dbConnectorsTable.id, connectorId));

      if (connector) {
        queryResult = await runConnectorQuery(connector, request.requesterEmail);
      }
    }

    await db
      .update(dsarRequestsTable)
      .set({
        status: queryResult !== null ? "fulfilled" : "approved",
        approverId: auth.userId,
        approverNotes: notes ?? null,
        connectorId: connectorId ?? null,
        queryResult,
        resolvedAt: new Date(),
      })
      .where(eq(dsarRequestsTable.id, id));

    if (queryResult) {
      await sendFulfillmentEmail(
        request.requesterEmail,
        request.requesterName,
        request.requestType,
        queryResult
      );
    }

    res.json({ success: true, status: queryResult ? "fulfilled" : "approved", queryResult });
  } catch (err) {
    req.log.error({ err }, "Approve DSAR error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/dsar/requests/:id/deny
router.post("/dsar/requests/:id/deny", async (req: any, res) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!isApprover(auth.userId)) {
    res.status(403).json({ error: "Forbidden: approver access required" });
    return;
  }

  const id = parseInt(req.params.id, 10);
  const { reason } = req.body as { reason: string };

  try {
    const [request] = await db
      .select()
      .from(dsarRequestsTable)
      .where(eq(dsarRequestsTable.id, id));

    if (!request) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    await db
      .update(dsarRequestsTable)
      .set({
        status: "denied",
        approverId: auth.userId,
        approverNotes: reason ?? null,
        resolvedAt: new Date(),
      })
      .where(eq(dsarRequestsTable.id, id));

    await sendDenialEmail(
      request.requesterEmail,
      request.requesterName,
      request.requestType,
      reason ?? "No reason provided"
    );

    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Deny DSAR error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/dsar/me — check if current user is an approver
router.get("/dsar/me", async (req: any, res) => {
  const auth = getAuth(req);
  res.json({ isApprover: isApprover(auth?.userId) });
});

// ---- Connectors ----

// GET /api/dsar/connectors
router.get("/dsar/connectors", async (req: any, res) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const rows = await db
      .select({
        id: dbConnectorsTable.id,
        name: dbConnectorsTable.name,
        type: dbConnectorsTable.type,
        host: dbConnectorsTable.host,
        port: dbConnectorsTable.port,
        database: dbConnectorsTable.database,
        username: dbConnectorsTable.username,
        restUrl: dbConnectorsTable.restUrl,
        defaultQuery: dbConnectorsTable.defaultQuery,
        createdAt: dbConnectorsTable.createdAt,
      })
      .from(dbConnectorsTable)
      .orderBy(desc(dbConnectorsTable.createdAt));

    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "List connectors error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/dsar/connectors
router.post("/dsar/connectors", async (req: any, res) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!isApprover(auth.userId)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const { name, type, host, port, database, username, password, restUrl, restHeaders, defaultQuery } =
    req.body as {
      name: string;
      type: string;
      host?: string;
      port?: number;
      database?: string;
      username?: string;
      password?: string;
      restUrl?: string;
      restHeaders?: string;
      defaultQuery?: string;
    };

  if (!name || !type) {
    res.status(400).json({ error: "name and type are required" });
    return;
  }

  try {
    const [row] = await db
      .insert(dbConnectorsTable)
      .values({
        ownerId: auth.userId,
        name,
        type,
        host: host ?? null,
        port: port ?? null,
        database: database ?? null,
        username: username ?? null,
        password: password ?? null,
        restUrl: restUrl ?? null,
        restHeaders: restHeaders ?? null,
        defaultQuery: defaultQuery ?? null,
      })
      .returning({
        id: dbConnectorsTable.id,
        name: dbConnectorsTable.name,
        type: dbConnectorsTable.type,
        host: dbConnectorsTable.host,
        port: dbConnectorsTable.port,
        database: dbConnectorsTable.database,
        username: dbConnectorsTable.username,
        restUrl: dbConnectorsTable.restUrl,
        defaultQuery: dbConnectorsTable.defaultQuery,
        createdAt: dbConnectorsTable.createdAt,
      });
    res.status(201).json(row);
  } catch (err) {
    req.log.error({ err }, "Create connector error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/dsar/connectors/:id
router.delete("/dsar/connectors/:id", async (req: any, res) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (!isApprover(auth.userId)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const id = parseInt(req.params.id, 10);
  try {
    await db.delete(dbConnectorsTable).where(eq(dbConnectorsTable.id, id));
    res.json({ status: "deleted" });
  } catch (err) {
    req.log.error({ err }, "Delete connector error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/dsar/connectors/:id/test
router.post("/dsar/connectors/:id/test", async (req: any, res) => {
  const auth = getAuth(req);
  if (!auth?.userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const id = parseInt(req.params.id, 10);
  try {
    const [connector] = await db
      .select()
      .from(dbConnectorsTable)
      .where(eq(dbConnectorsTable.id, id));

    if (!connector) {
      res.status(404).json({ error: "Connector not found" });
      return;
    }

    const result = await testConnector(connector);
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Test connector error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---- Helpers ----

async function runConnectorQuery(connector: any, email: string): Promise<string | null> {
  if (connector.type === "postgres") {
    return runPostgresQuery(connector, email);
  } else if (connector.type === "rest") {
    return runRestQuery(connector, email);
  }
  return null;
}

async function runPostgresQuery(connector: any, email: string): Promise<string> {
  const client = new pg.Client({
    host: connector.host,
    port: connector.port ?? 5432,
    database: connector.database,
    user: connector.username,
    password: connector.password,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();
  try {
    const query = (connector.defaultQuery ?? "SELECT * FROM users WHERE email = $1").replace(
      /\{\{email\}\}/g,
      "$1"
    );
    const result = await client.query(query, [email]);
    return JSON.stringify(result.rows, null, 2);
  } finally {
    await client.end();
  }
}

async function runRestQuery(connector: any, email: string): Promise<string> {
  const url = (connector.restUrl ?? "").replace(/\{\{email\}\}/g, encodeURIComponent(email));
  let headers: Record<string, string> = { "Content-Type": "application/json" };

  try {
    if (connector.restHeaders) {
      headers = { ...headers, ...JSON.parse(connector.restHeaders) };
    }
  } catch {}

  const response = await fetch(url, { headers });
  const data = await response.json();
  return JSON.stringify(data, null, 2);
}

async function testConnector(
  connector: any
): Promise<{ success: boolean; message: string; sample?: string }> {
  if (connector.type === "postgres") {
    const client = new pg.Client({
      host: connector.host,
      port: connector.port ?? 5432,
      database: connector.database,
      user: connector.username,
      password: connector.password,
      ssl: { rejectUnauthorized: false },
    });
    try {
      await client.connect();
      await client.query("SELECT 1");
      await client.end();
      return { success: true, message: "Connection successful" };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  } else if (connector.type === "rest") {
    try {
      const url = connector.restUrl ?? "";
      let headers: Record<string, string> = {};
      try {
        if (connector.restHeaders) headers = JSON.parse(connector.restHeaders);
      } catch {}
      const r = await fetch(url, { method: "HEAD", headers });
      return { success: r.ok, message: r.ok ? "Endpoint reachable" : `HTTP ${r.status}` };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  }
  return { success: false, message: "Unknown connector type" };
}

export default router;
