import { Router, type IRouter } from "express";
import { db, farmsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { CreateFarmBody, UpdateFarmBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

function safeFarm(farm: typeof farmsTable.$inferSelect) {
  return {
    id: farm.id,
    userId: farm.userId,
    farmName: farm.farmName,
    country: farm.country,
    region: farm.region ?? null,
    latitude: farm.latitude != null ? Number(farm.latitude) : null,
    longitude: farm.longitude != null ? Number(farm.longitude) : null,
    farmSizeHectares: Number(farm.farmSizeHectares),
    soilType: farm.soilType,
    waterSource: farm.waterSource,
    farmingMethod: farm.farmingMethod,
    isPrimary: farm.isPrimary,
    createdAt: farm.createdAt.toISOString(),
    updatedAt: farm.updatedAt.toISOString(),
  };
}

// GET /farms
router.get("/farms", requireAuth, async (req, res): Promise<void> => {
  const farms = await db
    .select()
    .from(farmsTable)
    .where(eq(farmsTable.userId, req.user!.id))
    .orderBy(farmsTable.createdAt);

  res.json(farms.map(safeFarm));
});

// POST /farms
router.post("/farms", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateFarmBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // If setting as primary, unset all existing primaries
  if (parsed.data.isPrimary) {
    await db
      .update(farmsTable)
      .set({ isPrimary: false })
      .where(eq(farmsTable.userId, req.user!.id));
  }

  const [farm] = await db
    .insert(farmsTable)
    .values({
      userId: req.user!.id,
      farmName: parsed.data.farmName,
      country: parsed.data.country,
      region: parsed.data.region ?? undefined,
      latitude: parsed.data.latitude != null ? String(parsed.data.latitude) : undefined,
      longitude: parsed.data.longitude != null ? String(parsed.data.longitude) : undefined,
      farmSizeHectares: String(parsed.data.farmSizeHectares),
      soilType: parsed.data.soilType,
      waterSource: parsed.data.waterSource,
      farmingMethod: parsed.data.farmingMethod,
      isPrimary: parsed.data.isPrimary ?? false,
    })
    .returning();

  res.status(201).json(safeFarm(farm));
});

// GET /farms/:id
router.get("/farms/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [farm] = await db
    .select()
    .from(farmsTable)
    .where(and(eq(farmsTable.id, id), eq(farmsTable.userId, req.user!.id)));

  if (!farm) { res.status(404).json({ error: "Farm not found" }); return; }
  res.json(safeFarm(farm));
});

// PATCH /farms/:id
router.patch("/farms/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdateFarmBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const existing = await db
    .select({ id: farmsTable.id })
    .from(farmsTable)
    .where(and(eq(farmsTable.id, id), eq(farmsTable.userId, req.user!.id)));

  if (!existing.length) { res.status(404).json({ error: "Farm not found" }); return; }

  if (parsed.data.isPrimary) {
    await db
      .update(farmsTable)
      .set({ isPrimary: false })
      .where(eq(farmsTable.userId, req.user!.id));
  }

  const updates: Partial<typeof farmsTable.$inferInsert> = {};
  if (parsed.data.farmName != null) updates.farmName = parsed.data.farmName;
  if (parsed.data.country != null) updates.country = parsed.data.country;
  if (parsed.data.region !== undefined) updates.region = parsed.data.region ?? undefined;
  if (parsed.data.latitude !== undefined) updates.latitude = parsed.data.latitude != null ? String(parsed.data.latitude) : undefined;
  if (parsed.data.longitude !== undefined) updates.longitude = parsed.data.longitude != null ? String(parsed.data.longitude) : undefined;
  if (parsed.data.farmSizeHectares != null) updates.farmSizeHectares = String(parsed.data.farmSizeHectares);
  if (parsed.data.soilType != null) updates.soilType = parsed.data.soilType;
  if (parsed.data.waterSource != null) updates.waterSource = parsed.data.waterSource;
  if (parsed.data.farmingMethod != null) updates.farmingMethod = parsed.data.farmingMethod;
  if (parsed.data.isPrimary != null) updates.isPrimary = parsed.data.isPrimary;

  const [farm] = await db
    .update(farmsTable)
    .set(updates)
    .where(eq(farmsTable.id, id))
    .returning();

  res.json(safeFarm(farm));
});

// DELETE /farms/:id
router.delete("/farms/:id", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const deleted = await db
    .delete(farmsTable)
    .where(and(eq(farmsTable.id, id), eq(farmsTable.userId, req.user!.id)))
    .returning();

  if (!deleted.length) { res.status(404).json({ error: "Farm not found" }); return; }
  res.sendStatus(204);
});

// PATCH /farms/:id/set-primary
router.patch("/farms/:id/set-primary", requireAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const existing = await db
    .select({ id: farmsTable.id })
    .from(farmsTable)
    .where(and(eq(farmsTable.id, id), eq(farmsTable.userId, req.user!.id)));

  if (!existing.length) { res.status(404).json({ error: "Farm not found" }); return; }

  await db
    .update(farmsTable)
    .set({ isPrimary: false })
    .where(eq(farmsTable.userId, req.user!.id));

  const [farm] = await db
    .update(farmsTable)
    .set({ isPrimary: true })
    .where(eq(farmsTable.id, id))
    .returning();

  res.json(safeFarm(farm));
});

export default router;
