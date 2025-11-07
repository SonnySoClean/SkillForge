import OpenAI from "openai";
import type { Skill } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

interface SkillWithDemand extends Skill {
  demandScore: number;
  trend: string;
  jobCount: number;
}

interface Prediction {
  type: "insight" | "recommendation" | "warning" | "opportunity";
  title: string;
  description: string;
  action?: string;
}

export async function generateCareerPredictions(
  skills: SkillWithDemand[],
  username: string
): Promise<Prediction[]> {
  try {
    const skillsSummary = skills
      .map(s => `${s.name} (Level: ${s.level}/10, Demand: ${s.demandScore}%, Trend: ${s.trend}, Jobs: ${s.jobCount})`)
      .join("\n");

    const prompt = `You are a career advisor analyzing a developer's skills against current job market trends.

User: ${username}
Skills Analysis:
${skillsSummary}

Based on this data, provide 3-4 personalized career predictions. For each prediction, specify:
1. Type: "insight", "recommendation", "warning", or "opportunity"
2. Title: Brief, engaging headline (max 8 words)
3. Description: Specific, actionable insight (2-3 sentences, max 150 chars)
4. Action: Optional CTA button text (max 4 words)

Focus on:
- Skills with high demand (>75%) = opportunities
- Skills with low demand (<50%) = warnings or pivot recommendations
- Complementary skills they should learn
- Emerging trends in their tech stack
- Career advancement opportunities

Return ONLY a valid JSON array of predictions. Example format:
[
  {
    "type": "opportunity",
    "title": "TypeScript Demand Rising Fast",
    "description": "Your TypeScript skills match 85% of senior roles. Market demand up 30% this quarter.",
    "action": "Explore Senior Roles"
  }
]`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a precise career advisor. Return only valid JSON arrays, no markdown or explanations.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const content = response.choices[0]?.message?.content || "[]";
    
    // Clean up the response - remove markdown code blocks if present
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    const cleanedContent = jsonMatch ? jsonMatch[0] : content;
    
    const predictions: Prediction[] = JSON.parse(cleanedContent);
    
    // Validate and return
    return predictions.filter(p => 
      p.type && p.title && p.description &&
      ['insight', 'recommendation', 'warning', 'opportunity'].includes(p.type)
    ).slice(0, 4); // Max 4 predictions
    
  } catch (error: any) {
    console.error("OpenAI prediction error:", error.message);
    // Fallback to rule-based predictions
    return generateRuleBasedPredictions(skills);
  }
}

function generateRuleBasedPredictions(skills: SkillWithDemand[]): Prediction[] {
  const predictions: Prediction[] = [];

  // Find high-demand skills
  const highDemandSkills = skills.filter(s => s.demandScore > 75);
  if (highDemandSkills.length > 0) {
    const topSkill = highDemandSkills[0];
    predictions.push({
      type: "opportunity",
      title: `${topSkill.name} In High Demand`,
      description: `Your ${topSkill.name} skills match ${topSkill.demandScore}% of job postings. ${topSkill.jobCount}+ positions available.`,
      action: "View Jobs",
    });
  }

  // Find skills with rising trends
  const risingSkills = skills.filter(s => s.trend === "up");
  if (risingSkills.length > 0 && risingSkills[0].name !== highDemandSkills[0]?.name) {
    const skill = risingSkills[0];
    predictions.push({
      type: "insight",
      title: `${skill.name} Trending Upward`,
      description: `Market demand for ${skill.name} is growing. Your level ${skill.level} expertise positions you well.`,
    });
  }

  // Suggest complementary skills
  const jsSkill = skills.find(s => s.name.toLowerCase() === 'javascript');
  if (jsSkill && !skills.find(s => s.name.toLowerCase() === 'typescript')) {
    predictions.push({
      type: "recommendation",
      title: "Consider Learning TypeScript",
      description: "With your JavaScript background, TypeScript would complement your skillset. 78% of modern web jobs prefer it.",
      action: "Explore Courses",
    });
  }

  // Warn about low-demand skills
  const lowDemandSkills = skills.filter(s => s.demandScore < 40);
  if (lowDemandSkills.length > 0) {
    const skill = lowDemandSkills[0];
    predictions.push({
      type: "warning",
      title: `${skill.name} Demand Declining`,
      description: `Only ${skill.demandScore}% demand. Consider diversifying with modern alternatives or frameworks.`,
      action: "View Alternatives",
    });
  }

  return predictions.slice(0, 4);
}
