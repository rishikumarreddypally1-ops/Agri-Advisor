import { Router, type IRouter } from "express";
import { db, followupsTable, advisoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateFollowupBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { generateFollowupAnswer } from "../lib/gemini";

const router: IRouter = Router();

// GET /advisories/:id/followups
router.get("/advisories/:id/followups", requireAuth, async (req, res): Promise<void> => {
  const advisoryId = Number(req.params.id);
  if (isNaN(advisoryId)) { res.status(400).json({ error: "Invalid id" }); return; }

  // Verify ownership
  const [adv] = await db
    .select({ id: advisoriesTable.id })
    .from(advisoriesTable)
    .where(and(eq(advisoriesTable.id, advisoryId), eq(advisoriesTable.userId, req.user!.id)));

  if (!adv) { res.status(403).json({ error: "Advisory not found" }); return; }

  const followups = await db
    .select()
    .from(followupsTable)
    .where(eq(followupsTable.advisoryId, advisoryId))
    .orderBy(followupsTable.createdAt);

  res.json(
    followups.map((f) => ({
      id: f.id,
      advisoryId: f.advisoryId,
      question: f.question,
      answer: f.answer ?? null,
      status: f.status,
      createdAt: f.createdAt.toISOString(),
    }))
  );
});

// POST /advisories/:id/followups
router.post("/advisories/:id/followups", requireAuth, async (req, res): Promise<void> => {
  const advisoryId = Number(req.params.id);
  if (isNaN(advisoryId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = CreateFollowupBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  // Verify ownership and get advisory data
  const [adv] = await db
    .select()
    .from(advisoriesTable)
    .where(and(eq(advisoriesTable.id, advisoryId), eq(advisoriesTable.userId, req.user!.id)));

  if (!adv) { res.status(403).json({ error: "Advisory not found" }); return; }

  const [followup] = await db
    .insert(followupsTable)
    .values({
      advisoryId,
      userId: req.user!.id,
      question: parsed.data.question,
      status: "generating",
    })
    .returning();

  try {
    const { answer, model } = await generateFollowupAnswer(
      parsed.data.question,
      (adv.advisoryOutput as Record<string, unknown>) ?? {},
      (adv.inputData as Record<string, unknown>) ?? {}
    );

    const [updated] = await db
      .update(followupsTable)
      .set({ answer, status: "answered", modelUsed: model })
      .where(eq(followupsTable.id, followup.id))
      .returning();

    res.status(201).json({
      id: updated.id,
      advisoryId: updated.advisoryId,
      question: updated.question,
      answer: updated.answer ?? null,
      status: updated.status,
      createdAt: updated.createdAt.toISOString(),
    });
  } catch {
    await db
      .update(followupsTable)
      .set({ status: "failed" })
      .where(eq(followupsTable.id, followup.id));

    res.status(500).json({ error: "Failed to generate answer. Please try again." });
  }
});

// DELETE /advisories/:id/followups/:fid
router.delete("/advisories/:id/followups/:fid", requireAuth, async (req, res): Promise<void> => {
  const advisoryId = Number(req.params.id);
  const fid = Number(req.params.fid);
  if (isNaN(advisoryId) || isNaN(fid)) { res.status(400).json({ error: "Invalid id" }); return; }

  const deleted = await db
    .delete(followupsTable)
    .where(and(eq(followupsTable.id, fid), eq(followupsTable.advisoryId, advisoryId), eq(followupsTable.userId, req.user!.id)))
    .returning();

  if (!deleted.length) { res.status(404).json({ error: "Follow-up not found" }); return; }
  res.sendStatus(204);
});

export default router;
