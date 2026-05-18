import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, toolResultsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = userId;
  next();
}

router.get("/history", requireAuth, async (req: any, res) => {
  try {
    const rows = await db
      .select()
      .from(toolResultsTable)
      .where(eq(toolResultsTable.userId, req.userId))
      .orderBy(desc(toolResultsTable.createdAt))
      .limit(100);
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to list history");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/history", requireAuth, async (req: any, res) => {
  const { tool, title, summary, result } = req.body as {
    tool: string;
    title: string;
    summary?: string;
    result: string;
  };

  if (!tool || !title || !result) {
    res.status(400).json({ error: "tool, title, and result are required" });
    return;
  }

  try {
    const [row] = await db
      .insert(toolResultsTable)
      .values({ userId: req.userId, tool, title, summary: summary ?? null, result })
      .returning();
    res.status(201).json(row);
  } catch (err) {
    req.log.error({ err }, "Failed to save history");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/history/:id", requireAuth, async (req: any, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    const deleted = await db
      .delete(toolResultsTable)
      .where(and(eq(toolResultsTable.id, id), eq(toolResultsTable.userId, req.userId)))
      .returning();

    if (deleted.length === 0) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json({ status: "deleted" });
  } catch (err) {
    req.log.error({ err }, "Failed to delete history");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
