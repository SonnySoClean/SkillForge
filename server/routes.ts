import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { hashPassword, comparePassword, generateToken, authMiddleware, type AuthRequest } from "./auth";
import { insertUserSchema, loginSchema, githubSyncSchema, trendAnalysisSchema } from "@shared/schema";
import { extractSkillsFromGitHub } from "./services/github";
import { analyzeSkillDemand, analyzeMultipleSkills } from "./services/adzuna";
import { generateCareerPredictions } from "./services/predictions";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username already taken" });
      }

      // Hash password and create user
      const hashedPassword = await hashPassword(validatedData.password);
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Generate token
      const token = generateToken({ userId: user.id, email: user.email });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          usageCount: user.usageCount,
          isPro: user.isPro,
        },
      });
    } catch (error: any) {
      console.error("Register error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      const user = await storage.getUserByEmail(validatedData.email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await comparePassword(validatedData.password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = generateToken({ userId: user.id, email: user.email });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          githubUsername: user.githubUsername,
          usageCount: user.usageCount,
          isPro: user.isPro,
        },
      });
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Get current user
  app.get("/api/auth/me", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        githubUsername: user.githubUsername,
        usageCount: user.usageCount,
        isPro: user.isPro,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // GitHub sync route
  app.post("/api/profile/sync-github", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const validatedData = githubSyncSchema.parse(req.body);
      const userId = req.userId!;

      // Check usage limits for free users
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.isPro && user.usageCount >= 3) {
        return res.status(429).json({ 
          error: "Free tier limit reached", 
          message: "Upgrade to Pro for unlimited syncs"
        });
      }

      // Extract skills from GitHub
      const extractedSkills = await extractSkillsFromGitHub(validatedData.githubUsername);

      if (extractedSkills.length === 0) {
        return res.status(404).json({ 
          error: "No repositories found",
          message: "This GitHub user has no public repositories with detectable languages"
        });
      }

      // Delete existing skills and create new ones
      await storage.deleteUserSkills(userId);
      
      const createdSkills = await Promise.all(
        extractedSkills.map(skill =>
          storage.createSkill({
            userId,
            name: skill.name,
            level: skill.level,
            repoCount: skill.repoCount,
          })
        )
      );

      // Update user's GitHub username and increment usage count
      await storage.updateUser(userId, { 
        githubUsername: validatedData.githubUsername 
      });
      
      if (!user.isPro) {
        await storage.incrementUsageCount(userId);
      }

      res.json({
        skills: createdSkills,
        message: `Successfully extracted ${createdSkills.length} skills from GitHub`,
      });
    } catch (error: any) {
      console.error("GitHub sync error:", error);
      if (error.message?.includes("not found")) {
        return res.status(404).json({ error: "GitHub user not found" });
      }
      if (error.name === "ZodError") {
        return res.status(400).json({ error: "Invalid input", details: error.errors });
      }
      res.status(500).json({ error: "Failed to sync GitHub profile" });
    }
  });

  // Get user's skills
  app.get("/api/skills", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const skills = await storage.getUserSkills(req.userId!);
      res.json({ skills });
    } catch (error) {
      console.error("Get skills error:", error);
      res.status(500).json({ error: "Failed to fetch skills" });
    }
  });

  // Analyze skill trends
  app.post("/api/trends/analyze", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check usage limits for free users
      if (!user.isPro && user.usageCount >= 3) {
        return res.status(429).json({ 
          error: "Free tier limit reached", 
          message: "Upgrade to Pro for unlimited trend analyses"
        });
      }

      // Get user's skills
      const userSkills = await storage.getUserSkills(userId);
      
      if (userSkills.length === 0) {
        return res.status(400).json({ 
          error: "No skills found",
          message: "Please sync your GitHub profile first"
        });
      }

      // Analyze each skill's market demand
      const skillNames = userSkills.map(s => s.name);
      const demandData = await analyzeMultipleSkills(skillNames);

      // Store analysis history
      await Promise.all(
        demandData.map(data =>
          storage.createAnalysis({
            userId,
            skillName: data.skillName,
            demandScore: data.demandScore,
            trend: data.trend,
            jobCount: data.jobCount,
          })
        )
      );

      // Combine skills with demand data
      const skillsWithDemand = userSkills.map(skill => {
        const demand = demandData.find(d => d.skillName.toLowerCase() === skill.name.toLowerCase());
        return {
          ...skill,
          demandScore: demand?.demandScore || 50,
          trend: demand?.trend || "stable",
          jobCount: demand?.jobCount || 0,
          avgSalary: demand?.avgSalary,
        };
      });

      // Increment usage count for free users
      if (!user.isPro) {
        await storage.incrementUsageCount(userId);
      }

      res.json({
        skills: skillsWithDemand,
        totalSkills: skillsWithDemand.length,
        avgDemand: Math.round(
          skillsWithDemand.reduce((sum, s) => sum + s.demandScore, 0) / skillsWithDemand.length
        ),
      });
    } catch (error) {
      console.error("Analyze trends error:", error);
      res.status(500).json({ error: "Failed to analyze trends" });
    }
  });

  // Get AI predictions
  app.post("/api/predictions", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const userId = req.userId!;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get user's skills
      const userSkills = await storage.getUserSkills(userId);
      
      if (userSkills.length === 0) {
        return res.status(400).json({ 
          error: "No skills found",
          message: "Please sync your GitHub profile first"
        });
      }

      // Get recent analyses for skills
      const analyses = await storage.getUserAnalyses(userId, 20);
      
      // Combine skills with latest analysis data
      const skillsWithDemand = userSkills.map(skill => {
        const latestAnalysis = analyses.find(
          a => a.skillName.toLowerCase() === skill.name.toLowerCase()
        );
        return {
          ...skill,
          demandScore: latestAnalysis?.demandScore || 50,
          trend: latestAnalysis?.trend || "stable",
          jobCount: latestAnalysis?.jobCount || 0,
        };
      });

      // Generate AI predictions
      const predictions = await generateCareerPredictions(
        skillsWithDemand,
        user.username
      );

      res.json({ predictions });
    } catch (error) {
      console.error("Predictions error:", error);
      res.status(500).json({ error: "Failed to generate predictions" });
    }
  });

  // Get usage stats
  app.get("/api/usage", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({
        usageCount: user.usageCount,
        limit: user.isPro ? -1 : 3,
        isPro: user.isPro,
        remaining: user.isPro ? -1 : Math.max(0, 3 - user.usageCount),
      });
    } catch (error) {
      console.error("Usage stats error:", error);
      res.status(500).json({ error: "Failed to fetch usage stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
