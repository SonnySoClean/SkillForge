import { type User, type InsertUser, type Skill, type InsertSkill, type Analysis, type InsertAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  incrementUsageCount(userId: string): Promise<void>;
  
  // Skill operations
  getUserSkills(userId: string): Promise<Skill[]>;
  getSkillByName(userId: string, skillName: string): Promise<Skill | undefined>;
  createSkill(skill: InsertSkill): Promise<Skill>;
  updateSkill(id: string, updates: Partial<Skill>): Promise<Skill | undefined>;
  deleteUserSkills(userId: string): Promise<void>;
  
  // Analysis history operations
  getUserAnalyses(userId: string, limit?: number): Promise<Analysis[]>;
  getSkillAnalyses(userId: string, skillName: string): Promise<Analysis[]>;
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private skills: Map<string, Skill>;
  private analyses: Map<string, Analysis>;

  constructor() {
    this.users = new Map();
    this.skills = new Map();
    this.analyses = new Map();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      githubUsername: null,
      usageCount: 0,
      isPro: false,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async incrementUsageCount(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.usageCount += 1;
      this.users.set(userId, user);
    }
  }

  // Skill operations
  async getUserSkills(userId: string): Promise<Skill[]> {
    return Array.from(this.skills.values()).filter(
      (skill) => skill.userId === userId,
    );
  }

  async getSkillByName(userId: string, skillName: string): Promise<Skill | undefined> {
    return Array.from(this.skills.values()).find(
      (skill) => skill.userId === userId && skill.name.toLowerCase() === skillName.toLowerCase(),
    );
  }

  async createSkill(insertSkill: InsertSkill): Promise<Skill> {
    const id = randomUUID();
    const skill: Skill = {
      userId: insertSkill.userId,
      name: insertSkill.name,
      level: insertSkill.level ?? 5,
      repoCount: insertSkill.repoCount ?? 0,
      id,
      lastSynced: new Date(),
    };
    this.skills.set(id, skill);
    return skill;
  }

  async updateSkill(id: string, updates: Partial<Skill>): Promise<Skill | undefined> {
    const skill = this.skills.get(id);
    if (!skill) return undefined;
    
    const updatedSkill = { ...skill, ...updates };
    this.skills.set(id, updatedSkill);
    return updatedSkill;
  }

  async deleteUserSkills(userId: string): Promise<void> {
    const userSkills = await this.getUserSkills(userId);
    userSkills.forEach((skill) => this.skills.delete(skill.id));
  }

  // Analysis history operations
  async getUserAnalyses(userId: string, limit?: number): Promise<Analysis[]> {
    let analyses = Array.from(this.analyses.values())
      .filter((analysis) => analysis.userId === userId)
      .sort((a, b) => b.analyzedAt.getTime() - a.analyzedAt.getTime());
    
    if (limit) {
      analyses = analyses.slice(0, limit);
    }
    
    return analyses;
  }

  async getSkillAnalyses(userId: string, skillName: string): Promise<Analysis[]> {
    return Array.from(this.analyses.values())
      .filter((analysis) => 
        analysis.userId === userId && 
        analysis.skillName.toLowerCase() === skillName.toLowerCase()
      )
      .sort((a, b) => b.analyzedAt.getTime() - a.analyzedAt.getTime());
  }

  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<Analysis> {
    const id = randomUUID();
    const analysis: Analysis = {
      userId: insertAnalysis.userId,
      skillName: insertAnalysis.skillName,
      demandScore: insertAnalysis.demandScore,
      trend: insertAnalysis.trend,
      jobCount: insertAnalysis.jobCount ?? 0,
      id,
      analyzedAt: new Date(),
    };
    this.analyses.set(id, analysis);
    return analysis;
  }
}

export const storage = new MemStorage();
