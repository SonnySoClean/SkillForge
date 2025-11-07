import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  githubUsername: text("github_username"),
  usageCount: integer("usage_count").notNull().default(0),
  isPro: boolean("is_pro").notNull().default(false),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const skills = pgTable("skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  level: integer("level").notNull().default(5),
  repoCount: integer("repo_count").notNull().default(0),
  lastSynced: timestamp("last_synced").notNull().defaultNow(),
});

export const analysisHistory = pgTable("analysis_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  skillName: text("skill_name").notNull(),
  demandScore: integer("demand_score").notNull(),
  trend: text("trend").notNull(),
  jobCount: integer("job_count").notNull().default(0),
  analyzedAt: timestamp("analyzed_at").notNull().defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
}).extend({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  username: z.string().min(3, "Username must be at least 3 characters"),
});

export const insertSkillSchema = createInsertSchema(skills).omit({
  id: true,
  lastSynced: true,
});

export const insertAnalysisSchema = createInsertSchema(analysisHistory).omit({
  id: true,
  analyzedAt: true,
});

// Login schema
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// GitHub sync schema
export const githubSyncSchema = z.object({
  githubUsername: z.string().min(1, "GitHub username is required"),
});

// Trend analysis schema
export const trendAnalysisSchema = z.object({
  skills: z.array(z.string()).min(1, "At least one skill is required"),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type Skill = typeof skills.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysisHistory.$inferSelect;
export type LoginInput = z.infer<typeof loginSchema>;
export type GitHubSyncInput = z.infer<typeof githubSyncSchema>;
export type TrendAnalysisInput = z.infer<typeof trendAnalysisSchema>;
