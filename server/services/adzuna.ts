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

async function analyzeSkillDemandRaw(skillName: string): Promise<Omit<SkillDemandData, 'demandScore' | 'trend'>> {
  try {
    if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
      // Return mock data if API keys not configured (scoring will be done in analyzeMultipleSkills)
      return getMockDemandDataRaw(skillName);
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

    // Return raw data - scoring will be calculated relative to other skills
    return {
      skillName,
      jobCount,
      avgSalary,
    };
  } catch (error: any) {
    console.error(`Adzuna API error for ${skillName}:`, error.message);
    // Fallback to mock data on error
    return getMockDemandDataRaw(skillName);
  }
}

export async function analyzeMultipleSkills(skills: string[]): Promise<SkillDemandData[]> {
  // Analyze skills and collect raw job counts
  const rawResults: Array<Omit<SkillDemandData, 'demandScore' | 'trend'>> = [];
  
  for (const skill of skills) {
    try {
      const data = await analyzeSkillDemandRaw(skill);
      rawResults.push(data);
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error) {
      console.error(`Failed to analyze ${skill}:`, error);
    }
  }
  
  // Calculate relative demand scores based on the highest job count
  const maxJobCount = Math.max(...rawResults.map(r => r.jobCount), 1); // Avoid division by zero
  
  const results: SkillDemandData[] = rawResults.map(result => {
    // Normalize score: skill with most jobs = 100%, others scaled proportionally
    const demandScore = Math.round((result.jobCount / maxJobCount) * 100);
    
    // Determine trend based on relative demand score
    const trend: "up" | "down" | "stable" = 
      demandScore >= 70 ? "up" : 
      demandScore < 40 ? "down" : 
      "stable";
    
    return {
      skillName: result.skillName,
      jobCount: result.jobCount,
      demandScore,
      trend,
      avgSalary: result.avgSalary,
    };
  });
  
  return results;
}

function getMockDemandDataRaw(skillName: string): Omit<SkillDemandData, 'demandScore' | 'trend'> {
  // Mock data with more realistic variation in job counts
  const skill = skillName.toLowerCase();
  
  // Define tiers of skills with different job count ranges
  const veryPopularSkills = ['javascript', 'python', 'java'];
  const popularSkills = ['react', 'typescript', 'node.js', 'angular', 'vue'];
  const moderateSkills = ['rust', 'go', 'kotlin', 'swift', 'ruby'];
  
  let jobCount: number;
  let avgSalary: number;
  
  if (veryPopularSkills.some(s => skill.includes(s))) {
    // Very popular: 5000-15000 jobs
    jobCount = Math.floor(Math.random() * 10000) + 5000;
    avgSalary = Math.floor(Math.random() * 40000) + 100000;
  } else if (popularSkills.some(s => skill.includes(s))) {
    // Popular: 2000-8000 jobs
    jobCount = Math.floor(Math.random() * 6000) + 2000;
    avgSalary = Math.floor(Math.random() * 35000) + 95000;
  } else if (moderateSkills.some(s => skill.includes(s))) {
    // Moderate: 500-3000 jobs
    jobCount = Math.floor(Math.random() * 2500) + 500;
    avgSalary = Math.floor(Math.random() * 30000) + 90000;
  } else {
    // Niche: 100-1000 jobs
    jobCount = Math.floor(Math.random() * 900) + 100;
    avgSalary = Math.floor(Math.random() * 25000) + 75000;
  }
  
  return {
    skillName,
    jobCount,
    avgSalary,
  };
}
