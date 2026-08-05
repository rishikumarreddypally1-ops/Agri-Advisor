import { pgTable, text, serial, timestamp, boolean, integer, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { farmsTable } from "./farms";

export const advisoriesTable = pgTable("advisories", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  farmId: integer("farm_id").references(() => farmsTable.id, { onDelete: "set null" }),
  // Core crop info (indexed for filtering)
  cropType: text("crop_type").notNull(),
  cropVariety: text("crop_variety"),
  growthStage: text("growth_stage").notNull(),
  country: text("country").notNull(),
  region: text("region"),
  farmName: text("farm_name"),
  advisoryGoals: text("advisory_goals").array().notNull(),
  urgencyLevel: text("urgency_level").notNull(),
  preferredLanguage: text("preferred_language").notNull().default("en"),
  // Full input snapshot
  inputData: jsonb("input_data").notNull(),
  // AI output
  advisoryOutput: jsonb("advisory_output"),
  advisoryMarkdown: text("advisory_markdown"),
  severityRating: integer("severity_rating"),
  diagnosisSummary: text("diagnosis_summary"),
  // Status
  status: text("status").notNull().default("pending"),
  isShared: boolean("is_shared").notNull().default(false),
  shareToken: text("share_token").unique(),
  // AI metrics
  modelUsed: text("model_used"),
  totalTokens: integer("total_tokens"),
  generationLatencyMs: integer("generation_latency_ms"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAdvisorySchema = createInsertSchema(advisoriesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertAdvisory = z.infer<typeof insertAdvisorySchema>;
export type Advisory = typeof advisoriesTable.$inferSelect;
