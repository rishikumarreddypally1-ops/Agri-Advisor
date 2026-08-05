import { pgTable, text, serial, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const cropsTable = pgTable("crop_knowledge", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  commonName: text("common_name").notNull(),
  scientificName: text("scientific_name"),
  family: text("family"),
  category: text("category").notNull(),
  originRegion: text("origin_region"),
  growthDurationDaysMin: integer("growth_duration_days_min"),
  growthDurationDaysMax: integer("growth_duration_days_max"),
  idealTemperatureMin: numeric("ideal_temperature_min", { precision: 5, scale: 2 }),
  idealTemperatureMax: numeric("ideal_temperature_max", { precision: 5, scale: 2 }),
  idealRainfallMmMin: integer("ideal_rainfall_mm_min"),
  idealRainfallMmMax: integer("ideal_rainfall_mm_max"),
  idealSoilTypes: text("ideal_soil_types").array().notNull().default([]),
  idealPhMin: numeric("ideal_ph_min", { precision: 4, scale: 2 }),
  idealPhMax: numeric("ideal_ph_max", { precision: 4, scale: 2 }),
  commonDiseases: text("common_diseases").array().notNull().default([]),
  commonPests: text("common_pests").array().notNull().default([]),
  aiGrowingTips: text("ai_growing_tips"),
  aiTipsGeneratedAt: timestamp("ai_tips_generated_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCropSchema = createInsertSchema(cropsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCrop = z.infer<typeof insertCropSchema>;
export type Crop = typeof cropsTable.$inferSelect;
