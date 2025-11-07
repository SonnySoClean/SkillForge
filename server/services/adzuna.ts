import axios from "axios";

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;
const ADZUNA_BASE_URL = "https://api.adzuna.com/v1/api/jobs/us/search/1";

interface AdzunaJob {
  title: string;
  location: { display_name: string };
  company: { display_name: string };
  salary_min?: number;
  salary_max?: number;
}

interface SkillDemandData {
  skillName: string;
  jobCount: number;
  demandScore: number;
  trend: "up" | "down" | "stable";
  avgSalary?: number;
}

export async function analyzeSkillDemand(skillName: string): Promise<SkillDemandData> {
  try {
    if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
      // Return mock data if API keys not configured
      return getMockDemandData(skillName);
    }

    const response = await axios.get(ADZUNA_BASE_URL, {
      params: {
        app_id: ADZUNA_APP_ID,
        app_key: ADZUNA_APP_KEY,
        what: skillName,
        results_per_page: 50,
        "content-type": "application/json",
      },
    });

    const jobs = response.data.results as AdzunaJob[];
    const jobCount = response.data.count || jobs.length;

    // Calculate average salary
    const salaries = jobs
      .filter((job: AdzunaJob) => job.salary_min && job.salary_max)
      .map((job: AdzunaJob) => ((job.salary_min || 0) + (job.salary_max || 0)) / 2);
    
    const avgSalary = salaries.length > 0 
      ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length)
      : undefined;

    // Calculate demand score (0-100) based on job count
    // This is a simplified calculation - you could make it more sophisticated
    const demandScore = Math.min(Math.round((jobCount / 1000) * 100), 100);

    // Determine trend (simplified - in production you'd compare with historical data)
    const trend = demandScore > 70 ? "up" : demandScore < 40 ? "down" : "stable";

    return {
      skillName,
      jobCount,
      demandScore,
      trend,
      avgSalary,
    };
  } catch (error: any) {
    console.error(`Adzuna API error for ${skillName}:`, error.message);
    // Fallback to mock data on error
    return getMockDemandData(skillName);
  }
}

export async function analyzeMultipleSkills(skills: string[]): Promise<SkillDemandData[]> {
  // Analyze skills in parallel but respect API rate limits
  const results: SkillDemandData[] = [];
  
  for (const skill of skills) {
    try {
      const data = await analyzeSkillDemand(skill);
      results.push(data);
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error) {
      console.error(`Failed to analyze ${skill}:`, error);
    }
  }
  
  return results;
}

function getMockDemandData(skillName: string): SkillDemandData {
  // Mock data based on skill name patterns
  const popularSkills = ['javascript', 'python', 'react', 'typescript', 'node.js', 'java'];
  const skill = skillName.toLowerCase();
  
  const isPopular = popularSkills.some(s => skill.includes(s));
  
  return {
    skillName,
    jobCount: isPopular ? Math.floor(Math.random() * 2000) + 1000 : Math.floor(Math.random() * 500) + 100,
    demandScore: isPopular ? Math.floor(Math.random() * 20) + 75 : Math.floor(Math.random() * 40) + 40,
    trend: isPopular ? "up" : Math.random() > 0.5 ? "stable" : "down",
    avgSalary: isPopular ? Math.floor(Math.random() * 50000) + 100000 : Math.floor(Math.random() * 30000) + 70000,
  };
}
