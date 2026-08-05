import { Router, type IRouter } from "express";
import { db, advisoriesTable, farmsTable } from "@workspace/db";
import { eq, and, desc, count, sql, ilike } from "drizzle-orm";
import { CreateAdvisoryBody, UpdateAdvisoryStatusBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { generateAdvisory } from "../lib/gemini";
import { v4 as uuidv4 } from "uuid";

const router: IRouter = Router();

function safeAdvisory(adv: typeof advisoriesTable.$inferSelect) {
  return {
    id: adv.id,
    userId: adv.userId,
    farmId: adv.farmId ?? null,
    cropType: adv.cropType,
    cropVariety: adv.cropVariety ?? null,
    growthStage: adv.growthStage,
    country: adv.country,
    region: adv.region ?? null,
    advisoryGoals: adv.advisoryGoals,
    urgencyLevel: adv.urgencyLevel,
    preferredLanguage: adv.preferredLanguage,
    severityRating: adv.severityRating ?? null,
    diagnosisSummary: adv.diagnosisSummary ?? null,
    advisoryOutput: adv.advisoryOutput ?? null,
    advisoryMarkdown: adv.advisoryMarkdown ?? null,
    status: adv.status,
    isShared: adv.isShared,
    shareToken: adv.shareToken ?? null,
    modelUsed: adv.modelUsed ?? null,
    totalTokens: adv.totalTokens ?? null,
    generationLatencyMs: adv.generationLatencyMs ?? null,
    inputData: adv.inputData,
    createdAt: adv.createdAt.toISOString(),
    updatedAt: adv.updatedAt.toISOString(),
  };
}

// GET /advisories
router.get("/advisories", requireAuth, async (req, res): Promise<void> => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const offset = (page - 1) * limit;
  const cropType = req.query.cropType as string | undefined;
  const status = req.query.status as string | undefined;
  const urgency = req.query.urgency as string | undefined;

  let query = db
    .select()
    .from(advisoriesTable)
    .where(eq(advisoriesTable.userId, req.user!.id))
    .$dynamic();

  if (cropType) {
    query = query.where(and(eq(advisoriesTable.userId, req.user!.id), ilike(advisoriesTable.cropType, `%${cropType}%`)));
  }
  if (status) {
    query = query.where(and(eq(advisoriesTable.userId, req.user!.id), eq(advisoriesTable.status, status)));
  }
  if (urgency) {
    query = query.where(and(eq(advisoriesTable.userId, req.user!.id), eq(advisoriesTable.urgencyLevel, urgency)));
  }

  const [totalResult, advisories] = await Promise.all([
    db
      .select({ count: count() })
      .from(advisoriesTable)
      .where(eq(advisoriesTable.userId, req.user!.id)),
    db
      .select()
      .from(advisoriesTable)
      .where(eq(advisoriesTable.userId, req.user!.id))
      .orderBy(desc(advisoriesTable.createdAt))
      .limit(limit)
      .offset(offset),
  ]);

  const advisorySummaries = advisories.map((adv) => ({
    id: adv.id,
    cropType: adv.cropType,
    growthStage: adv.growthStage,
    country: adv.country,
    advisoryGoals: adv.advisoryGoals,
    urgencyLevel: adv.urgencyLevel,
    severityRating: adv.severityRating ?? null,
    diagnosisSummary: adv.diagnosisSummary ?? null,
    status: adv.status,
    createdAt: adv.createdAt.toISOString(),
  }));

  res.json({
    advisories: advisorySummaries,
    total: totalResult[0]?.count ?? 0,
    page,
    limit,
  });
});

// POST /advisories
router.post("/advisories", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateAdvisoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  // Verify farm ownership if provided
  if (data.farmId) {
    const farmId = Number(data.farmId);
    const [farm] = await db
      .select({ id: farmsTable.id })
      .from(farmsTable)
      .where(and(eq(farmsTable.id, farmId), eq(farmsTable.userId, req.user!.id)));
    if (!farm) {
      res.status(403).json({ error: "Farm not found or access denied" });
      return;
    }
  }

  const shareToken = uuidv4();

  // Insert pending record first
  const [advisory] = await db
    .insert(advisoriesTable)
    .values({
      userId: req.user!.id,
      farmId: data.farmId != null ? Number(data.farmId) : undefined,
      cropType: data.cropType,
      cropVariety: data.cropVariety ?? undefined,
      growthStage: data.growthStage,
      country: data.country,
      region: data.region ?? undefined,
      farmName: data.farmName ?? undefined,
      advisoryGoals: data.advisoryGoals,
      urgencyLevel: data.urgencyLevel,
      preferredLanguage: data.preferredLanguage ?? "en",
      inputData: data as unknown as Record<string, unknown>,
      status: "generating",
      shareToken,
    })
    .returning();

  try {
    const result = await generateAdvisory(data as unknown as Record<string, unknown>);

    const diagnosis = result.output.diagnosis as Record<string, unknown> | undefined;
    const severity = result.output.severity as Record<string, unknown> | undefined;

    const [updated] = await db
      .update(advisoriesTable)
      .set({
        advisoryOutput: result.output as Record<string, unknown>,
        advisoryMarkdown: result.markdown,
        severityRating: severity?.rating ? Number(severity.rating) : undefined,
        diagnosisSummary: diagnosis?.primary as string ?? undefined,
        status: "generated",
        modelUsed: result.model,
        totalTokens: result.tokens,
        generationLatencyMs: result.latencyMs,
      })
      .where(eq(advisoriesTable.id, advisory.id))
      .returning();

    res.status(201).json(safeAdvisory(updated));
  } catch (err) {
    await db
      .update(advisoriesTable)
      .set({ status: "failed" })
      .where(eq(advisoriesTable.id, advisory.id));

    res.status(500).json({ error: "Advisory generation failed. Please try again." });
  }
});

// GET /advisories/:id
router.get("/advisories/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [adv] = await db
    .select()
    .from(advisoriesTable)
    .where(and(eq(advisoriesTable.id, id), eq(advisoriesTable.userId, req.user!.id)));

  if (!adv) { res.status(404).json({ error: "Advisory not found" }); return; }
  res.json(safeAdvisory(adv));
});

// DELETE /advisories/:id
router.delete("/advisories/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const deleted = await db
    .delete(advisoriesTable)
    .where(and(eq(advisoriesTable.id, id), eq(advisoriesTable.userId, req.user!.id)))
    .returning();

  if (!deleted.length) { res.status(404).json({ error: "Advisory not found" }); return; }
  res.sendStatus(204);
});

// PATCH /advisories/:id/status
router.patch("/advisories/:id/status", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdateAdvisoryStatusBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [adv] = await db
    .update(advisoriesTable)
    .set({ status: parsed.data.status })
    .where(and(eq(advisoriesTable.id, id), eq(advisoriesTable.userId, req.user!.id)))
    .returning();

  if (!adv) { res.status(404).json({ error: "Advisory not found" }); return; }
  res.json(safeAdvisory(adv));
});

// POST /advisories/:id/share
router.post("/advisories/:id/share", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [existing] = await db
    .select({ id: advisoriesTable.id, shareToken: advisoriesTable.shareToken })
    .from(advisoriesTable)
    .where(and(eq(advisoriesTable.id, id), eq(advisoriesTable.userId, req.user!.id)));

  if (!existing) { res.status(404).json({ error: "Advisory not found" }); return; }

  const token = existing.shareToken ?? uuidv4();
  await db
    .update(advisoriesTable)
    .set({ isShared: true, shareToken: token })
    .where(eq(advisoriesTable.id, id));

  const base = process.env.ADVISORY_SHARE_BASE_URL ?? "http://localhost:3000/share";
  res.json({ shareToken: token, shareUrl: `${base}/${token}` });
});

// DELETE /advisories/:id/share
router.delete("/advisories/:id/share", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const updated = await db
    .update(advisoriesTable)
    .set({ isShared: false })
    .where(and(eq(advisoriesTable.id, id), eq(advisoriesTable.userId, req.user!.id)))
    .returning();

  if (!updated.length) { res.status(404).json({ error: "Advisory not found" }); return; }
  res.json({ message: "Sharing disabled" });
});

// GET /advisory/share/:token (public)
router.get("/advisory/share/:token", async (req, res): Promise<void> => {
  const { token } = req.params;

  const [adv] = await db
    .select()
    .from(advisoriesTable)
    .where(and(eq(advisoriesTable.shareToken, token), eq(advisoriesTable.isShared, true)));

  if (!adv) { res.status(404).json({ error: "Advisory not found" }); return; }

  res.json({
    id: adv.id,
    cropType: adv.cropType,
    growthStage: adv.growthStage,
    country: adv.country,
    severityRating: adv.severityRating ?? null,
    diagnosisSummary: adv.diagnosisSummary ?? null,
    advisoryOutput: adv.advisoryOutput ?? null,
    advisoryMarkdown: adv.advisoryMarkdown ?? null,
    createdAt: adv.createdAt.toISOString(),
  });
});

export default router;
