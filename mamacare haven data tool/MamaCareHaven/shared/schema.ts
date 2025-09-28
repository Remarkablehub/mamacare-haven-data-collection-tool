import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, jsonb, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

export const facility_submissions = pgTable("facility_submissions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  student_name: text("student_name").notNull(),
  student_id: text("student_id"),
  facility_name: text("facility_name").notNull(),
  facility_type: text("facility_type").notNull(),
  facility_address: text("facility_address").notNull(),
  gps: jsonb("gps").$type<{lat: number, lon: number}>(),
  contact_name: text("contact_name").notNull(),
  contact_role: text("contact_role"),
  contact_phone: text("contact_phone").notNull(),
  contact_email: text("contact_email"),
  preferred_language: text("preferred_language"),
  services: text("services").array(),
  services_other: text("services_other"),
  has_telehealth: boolean("has_telehealth"),
  has_ehr: boolean("has_ehr"),
  has_ultrasound: boolean("has_ultrasound"),
  has_pharmacy: boolean("has_pharmacy"),
  has_fibroid_treatment: boolean("has_fibroid_treatment"),
  has_mental_health: boolean("has_mental_health"),
  monthly_patients: integer("monthly_patients"),
  has_digital_platforms: boolean("has_digital_platforms"),
  digital_platforms: text("digital_platforms"),
  partnership_interest: text("partnership_interest").notNull(),
  collaboration_types: text("collaboration_types").array(),
  research_participation: boolean("research_participation"),
  current_challenges: text("current_challenges"),
  additional_comments: text("additional_comments"),
  authorized_signature: text("authorized_signature"),
  photo_urls: text("photo_urls").array(),
  has_consent: boolean("has_consent").notNull(),
  device_meta: jsonb("device_meta"),
  created_at: timestamp("created_at").defaultNow(),
  user_id: uuid("user_id").references(() => users.id),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
});

export const insertFacilitySubmissionSchema = createInsertSchema(facility_submissions).omit({
  id: true,
  created_at: true,
}).extend({
  gps: z.object({
    lat: z.number(),
    lon: z.number()
  }).optional()
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertFacilitySubmission = z.infer<typeof insertFacilitySubmissionSchema>;
export type FacilitySubmission = typeof facility_submissions.$inferSelect;
