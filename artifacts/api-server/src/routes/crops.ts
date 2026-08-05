import { Router, type IRouter } from "express";
import { db, cropsTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";

const router: IRouter = Router();

// GET /crops
router.get("/crops", async (req, res): Promise<void> => {
  const category = req.query.category as string | undefined;
  const q = req.query.q as string | undefined;

  let crops;

  if (q) {
    crops = await db
      .select()
      .from(cropsTable)
      .where(
        or(
          ilike(cropsTable.commonName, `%${q}%`),
          ilike(cropsTable.scientificName, `%${q}%`)
        )
      )
      .orderBy(cropsTable.commonName);
  } else if (category) {
    crops = await db
      .select()
      .from(cropsTable)
      .where(eq(cropsTable.category, category))
      .orderBy(cropsTable.commonName);
  } else {
    crops = await db
      .select()
      .from(cropsTable)
      .orderBy(cropsTable.commonName);
  }

  res.json(
    crops.map((c) => ({
      id: c.id,
      slug: c.slug,
      commonName: c.commonName,
      scientificName: c.scientificName ?? null,
      category: c.category,
      idealTemperatureMin: c.idealTemperatureMin != null ? Number(c.idealTemperatureMin) : null,
      idealTemperatureMax: c.idealTemperatureMax != null ? Number(c.idealTemperatureMax) : null,
      growthDurationDaysMin: c.growthDurationDaysMin ?? null,
      growthDurationDaysMax: c.growthDurationDaysMax ?? null,
    }))
  );
});

// GET /crops/:slug
router.get("/crops/:slug", async (req, res): Promise<void> => {
  const [crop] = await db
    .select()
    .from(cropsTable)
    .where(eq(cropsTable.slug, req.params.slug));

  if (!crop) { res.status(404).json({ error: "Crop not found" }); return; }

  res.json({
    id: crop.id,
    slug: crop.slug,
    commonName: crop.commonName,
    scientificName: crop.scientificName ?? null,
    family: crop.family ?? null,
    category: crop.category,
    originRegion: crop.originRegion ?? null,
    growthDurationDaysMin: crop.growthDurationDaysMin ?? null,
    growthDurationDaysMax: crop.growthDurationDaysMax ?? null,
    idealTemperatureMin: crop.idealTemperatureMin != null ? Number(crop.idealTemperatureMin) : null,
    idealTemperatureMax: crop.idealTemperatureMax != null ? Number(crop.idealTemperatureMax) : null,
    idealRainfallMmMin: crop.idealRainfallMmMin ?? null,
    idealRainfallMmMax: crop.idealRainfallMmMax ?? null,
    idealSoilTypes: crop.idealSoilTypes,
    idealPhMin: crop.idealPhMin != null ? Number(crop.idealPhMin) : null,
    idealPhMax: crop.idealPhMax != null ? Number(crop.idealPhMax) : null,
    commonDiseases: crop.commonDiseases,
    commonPests: crop.commonPests,
    aiGrowingTips: crop.aiGrowingTips ?? null,
  });
});

export default router;
