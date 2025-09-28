import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users, facility_submissions, type User, type InsertUser, type FacilitySubmission, type InsertFacilitySubmission } from "@shared/schema";
import { eq } from "drizzle-orm";

// Database connection with fallback to in-memory storage
let db: any = null;
let useMemoryStorage = false;

try {
  const sql = postgres(process.env.DATABASE_URL!, {
    ssl: 'require',
    max: 10,
    connect_timeout: 30,
    idle_timeout: 20,
    max_lifetime: 60 * 30
  });
  db = drizzle(sql);
  console.log('✅ Database connection initialized successfully');
} catch (error) {
  console.warn('Database connection failed, falling back to memory storage:', error);
  useMemoryStorage = true;
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getFacilitySubmissions(userId?: string): Promise<FacilitySubmission[]>;
  createFacilitySubmission(submission: InsertFacilitySubmission): Promise<FacilitySubmission>;
  getFacilitySubmissionById(id: string): Promise<FacilitySubmission | undefined>;
}

// In-memory storage for fallback
class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private submissions: Map<string, FacilitySubmission> = new Map();
  private emailToUserId: Map<string, string> = new Map();

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const userId = this.emailToUserId.get(email);
    return userId ? this.users.get(userId) : undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = `user_${Date.now()}_${Math.random()}`;
    const user: User = {
      id,
      email: insertUser.email,
      password: insertUser.password,
      created_at: new Date(),
    };
    this.users.set(id, user);
    this.emailToUserId.set(insertUser.email, id);
    return user;
  }

  async getFacilitySubmissions(userId?: string): Promise<FacilitySubmission[]> {
    const allSubmissions = Array.from(this.submissions.values());
    return userId ? allSubmissions.filter(s => s.user_id === userId) : allSubmissions;
  }

  async createFacilitySubmission(submission: InsertFacilitySubmission): Promise<FacilitySubmission> {
    const id = `submission_${Date.now()}_${Math.random()}`;
    const facilitySubmission: FacilitySubmission = {
      id,
      student_name: submission.student_name,
      student_id: submission.student_id || null,
      facility_name: submission.facility_name,
      facility_type: submission.facility_type,
      facility_address: submission.facility_address,
      gps: submission.gps || null,
      contact_name: submission.contact_name,
      contact_role: submission.contact_role || null,
      contact_phone: submission.contact_phone,
      contact_email: submission.contact_email || null,
      preferred_language: submission.preferred_language || null,
      services: submission.services || null,
      services_other: submission.services_other || null,
      has_telehealth: submission.has_telehealth || null,
      has_ehr: submission.has_ehr || null,
      has_ultrasound: submission.has_ultrasound || null,
      has_pharmacy: submission.has_pharmacy || null,
      has_fibroid_treatment: submission.has_fibroid_treatment || null,
      has_mental_health: submission.has_mental_health || null,
      monthly_patients: submission.monthly_patients || null,
      has_digital_platforms: submission.has_digital_platforms || null,
      digital_platforms: submission.digital_platforms || null,
      partnership_interest: submission.partnership_interest,
      collaboration_types: submission.collaboration_types || null,
      research_participation: submission.research_participation || null,
      current_challenges: submission.current_challenges || null,
      additional_comments: submission.additional_comments || null,
      authorized_signature: submission.authorized_signature || null,
      photo_urls: submission.photo_urls || null,
      has_consent: submission.has_consent,
      device_meta: submission.device_meta || null,
      user_id: submission.user_id || null,
      created_at: new Date(),
    };
    this.submissions.set(id, facilitySubmission);
    return facilitySubmission;
  }

  async getFacilitySubmissionById(id: string): Promise<FacilitySubmission | undefined> {
    return this.submissions.get(id);
  }
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    if (useMemoryStorage) return memStorage.getUser(id);
    try {
      const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Database error, falling back to memory:', error);
      useMemoryStorage = true;
      return memStorage.getUser(id);
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    if (useMemoryStorage) return memStorage.getUserByEmail(email);
    try {
      const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Database error, falling back to memory:', error);
      useMemoryStorage = true;
      return memStorage.getUserByEmail(email);
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    if (useMemoryStorage) return memStorage.createUser(insertUser);
    try {
      const result = await db.insert(users).values(insertUser).returning();
      return result[0];
    } catch (error) {
      console.error('Database error, falling back to memory:', error);
      useMemoryStorage = true;
      return memStorage.createUser(insertUser);
    }
  }

  async getFacilitySubmissions(userId?: string): Promise<FacilitySubmission[]> {
    if (useMemoryStorage) return memStorage.getFacilitySubmissions(userId);
    try {
      if (userId) {
        return await db.select().from(facility_submissions).where(eq(facility_submissions.user_id, userId));
      }
      return await db.select().from(facility_submissions);
    } catch (error) {
      console.error('Database error, falling back to memory:', error);
      useMemoryStorage = true;
      return memStorage.getFacilitySubmissions(userId);
    }
  }

  async createFacilitySubmission(submission: InsertFacilitySubmission): Promise<FacilitySubmission> {
    if (useMemoryStorage) return memStorage.createFacilitySubmission(submission);
    try {
      const result = await db.insert(facility_submissions).values(submission).returning();
      return result[0];
    } catch (error) {
      console.error('Database error, falling back to memory:', error);
      useMemoryStorage = true;
      return memStorage.createFacilitySubmission(submission);
    }
  }

  async getFacilitySubmissionById(id: string): Promise<FacilitySubmission | undefined> {
    if (useMemoryStorage) return memStorage.getFacilitySubmissionById(id);
    try {
      const result = await db.select().from(facility_submissions).where(eq(facility_submissions.id, id)).limit(1);
      return result[0];
    } catch (error) {
      console.error('Database error, falling back to memory:', error);
      useMemoryStorage = true;
      return memStorage.getFacilitySubmissionById(id);
    }
  }
}

const memStorage = new MemStorage();

export const storage = new DbStorage();
