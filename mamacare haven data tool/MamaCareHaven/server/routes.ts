import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import { insertUserSchema, insertFacilitySubmissionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { email, password } = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
      });

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      console.error("Registration error:", error);
      
      // More detailed error handling for database connection issues
      if (error.code === 'CONNECT_TIMEOUT' || error.code === 'CONNECTION_TERMINATED') {
        res.status(503).json({ error: "Database connection failed. Please try again." });
      } else if (error.message?.includes('already exists')) {
        res.status(400).json({ error: "User already exists" });
      } else {
        res.status(400).json({ error: "Registration failed. Please check your information." });
      }
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = insertUserSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Login error:", error);
      res.status(400).json({ error: "Invalid login data" });
    }
  });

  // Facility submission routes
  app.get("/api/submissions", async (req, res) => {
    try {
      const userId = req.query.userId as string;
      const submissions = await storage.getFacilitySubmissions(userId);
      res.json(submissions);
    } catch (error) {
      console.error("Get submissions error:", error);
      res.status(500).json({ error: "Failed to fetch submissions" });
    }
  });

  app.post("/api/submissions", async (req, res) => {
    try {
      const submissionData = insertFacilitySubmissionSchema.parse(req.body);
      const submission = await storage.createFacilitySubmission(submissionData);
      res.json(submission);
    } catch (error) {
      console.error("Create submission error:", error);
      res.status(400).json({ error: "Invalid submission data" });
    }
  });

  app.get("/api/submissions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const submission = await storage.getFacilitySubmissionById(id);
      
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }

      res.json(submission);
    } catch (error) {
      console.error("Get submission error:", error);
      res.status(500).json({ error: "Failed to fetch submission" });
    }
  });

  // Share link validation
  app.get("/api/share/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const submission = await storage.getFacilitySubmissionById(id);
      
      if (!submission) {
        return res.status(404).json({ error: "Submission not found" });
      }

      // Return public-safe version of submission data
      const publicSubmission = {
        id: submission.id,
        facility_name: submission.facility_name,
        facility_type: submission.facility_type,
        facility_address: submission.facility_address,
        contact_name: submission.contact_name,
        services: submission.services,
        partnership_interest: submission.partnership_interest,
        created_at: submission.created_at,
        student_name: submission.student_name,
      };

      res.json(publicSubmission);
    } catch (error) {
      console.error("Share link error:", error);
      res.status(500).json({ error: "Failed to fetch shared submission" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
