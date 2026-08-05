import { Router, type IRouter } from "express";
import { db, advisoriesTable, farmsTable } from "@workspace/db";
import { eq, count, sql, desc, gte } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

// GET /dashboard/stats
router.get("/dashboard/stats", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalAdvisories,
    totalFarms,
    uniqueCrops,
    criticalAdvisories,
    generatedThisMonth,
    lastAdvisory,
  ] = await Promise.all([
    db.select({ count: count() }).from(advisoriesTable).where(eq(advisoriesTable.userId, userId)),
    db.select({ count: count() }).from(farmsTable).where(eq(farmsTable.userId, userId)),
    db
      .selectDistinct({ cropType: advisoriesTable.cropType })
      .from(advisoriesTable)
      .where(eq(advisoriesTable.userId, userId)),
    db
      .select({ count: count() })
      .from(advisoriesTable)
      .where(eq(advisoriesTable.userId, userId))
      .where(eq(advisoriesTable.urgencyLevel, "critical")),
    db
      .select({ count: count() })
      .from(advisoriesTable)
      .where(eq(advisoriesTable.userId, userId))
      .where(gte(advisoriesTable.createdAt, startOfMonth)),
    db
      .select({ createdAt: advisoriesTable.createdAt })
      .from(advisoriesTable)
      .where(eq(advisoriesTable.userId, userId))
      .orderBy(desc(advisoriesTable.createdAt))
      .limit(1),
  ]);

  res.json({
    totalAdvisories: totalAdvisories[0]?.count ?? 0,
    totalFarms: totalFarms[0]?.count ?? 0,
    uniqueCrops: uniqueCrops.length,
    criticalAdvisories: criticalAdvisories[0]?.count ?? 0,
    generatedThisMonth: generatedThisMonth[0]?.count ?? 0,
    lastAdvisoryAt: lastAdvisory[0]?.createdAt?.toISOString() ?? null,
  });
});

// GET /dashboard/recent
router.get("/dashboard/recent", requireAuth, async (req, res): Promise<void> => {
  const recent = await db
    .select()
    .from(advisoriesTable)
    .where(eq(advisoriesTable.userId, req.user!.id))
    .orderBy(desc(advisoriesTable.createdAt))
    .limit(5);

  res.json(
    recent.map((adv) => ({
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
    }))
  );
});

// GET /dashboard/crop-breakdown
router.get("/dashboard/crop-breakdown", requireAuth, async (req, res): Promise<void> => {
  const breakdown = await db
    .select({
      cropType: advisoriesTable.cropType,
      count: count(),
    })
    .from(advisoriesTable)
    .where(eq(advisoriesTable.userId, req.user!.id))
    .groupBy(advisoriesTable.cropType)
    .orderBy(desc(count()));

  res.json(breakdown.map((b) => ({ cropType: b.cropType, count: b.count })));
});

// GET /dashboard/severity-breakdown
router.get("/dashboard/severity-breakdown", requireAuth, async (req, res): Promise<void> => {
  const labels: Record<number, string> = {
    1: "Low — Monitoring",
    2: "Moderate — Act within 7 days",
    3: "High — Act within 48 hours",
    4: "Critical — Immediate Action",
  };

  const breakdown = await db
    .select({
      severityRating: advisoriesTable.severityRating,
      count: count(),
    })
    .from(advisoriesTable)
    .where(eq(advisoriesTable.userId, req.user!.id))
    .where(sql`${advisoriesTable.severityRating} IS NOT NULL`)
    .groupBy(advisoriesTable.severityRating)
    .orderBy(advisoriesTable.severityRating);

  res.json(
    breakdown.map((b) => ({
      severity: b.severityRating ?? 0,
      label: labels[b.severityRating ?? 0] ?? "Unknown",
      count: b.count,
    }))
  );
});

export default router;
