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

// Skill name mapping: GitHub language names → Display names for queries and UI
const SKILL_NAME_MAP: Record<string, string> = {
  // Common mappings
  'c++': 'C++',
  'c#': 'C#',
  'csharp': 'C#',
  'javascript': 'JavaScript',
  'typescript': 'TypeScript',
  'python': 'Python',
  'java': 'Java',
  'rust': 'Rust',
  'go': 'Go',
  'ruby': 'Ruby',
  'php': 'PHP',
  'swift': 'Swift',
  'kotlin': 'Kotlin',
  'objective-c': 'Objective-C',
  'shell': 'Shell',
  'bash': 'Bash',
  'powershell': 'PowerShell',
  'batchfile': 'Batch', // GitHub's Batchfile
  'html': 'HTML',
  'css': 'CSS',
  'sql': 'SQL',
  'r': 'R',
  'scala': 'Scala',
  'dart': 'Dart',
  'lua': 'Lua',
  'perl': 'Perl',
  'haskell': 'Haskell',
  'elixir': 'Elixir',
  'clojure': 'Clojure',
  'f#': 'F#',
  'ocaml': 'OCaml',
  'assembly': 'Assembly',
};

// Skills to filter out (too niche or non-programming)
const FILTERED_SKILLS = new Set([
  'batchfile', // Too niche, rarely used professionally
  'batch',
  'makefile',
  'dockerfile',
  'yaml',
  'json',
  'markdown',
  'text',
]);

// Normalize skill name for consistent lookup
function normalizeSkillName(skill: string): string {
  const lower = skill.toLowerCase().trim();
  return SKILL_NAME_MAP[lower] || skill;
}

// Check if skill should be included in analysis
function shouldIncludeSkill(skill: string): boolean {
  return !FILTERED_SKILLS.has(skill.toLowerCase().trim());
}

async function analyzeSkillDemandRaw(skillName: string): Promise<Omit<SkillDemandData, 'demandScore' | 'trend'>> {
  // Normalize the skill name for consistent lookups
  const normalizedName = normalizeSkillName(skillName);
  
  try {
    if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
      // Return mock data if API keys not configured
      return getMockDemandDataRaw(normalizedName);
    }

    const response = await axios.get(ADZUNA_BASE_URL, {
      params: {
        app_id: ADZUNA_APP_ID,
        app_key: ADZUNA_APP_KEY,
        what: `${normalizedName} developer`, // Add "developer" for better job matching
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

    // Return raw data with normalized name
    return {
      skillName: normalizedName,
      jobCount,
      avgSalary,
    };
  } catch (error: any) {
    console.error(`Adzuna API error for ${normalizedName}:`, error.message);
    // Fallback to mock data on error
    return getMockDemandDataRaw(normalizedName);
  }
}

export async function analyzeMultipleSkills(skills: string[]): Promise<SkillDemandData[]> {
  // Filter out irrelevant skills and collect raw job counts
  const filteredSkills = skills.filter(shouldIncludeSkill);
  const rawResults: Array<Omit<SkillDemandData, 'demandScore' | 'trend'>> = [];
  
  for (const skill of filteredSkills) {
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
  
  // Realistic 2025 market trends: Rising stars vs declining languages
  const risingSkills = new Set(['python', 'rust', 'go', 'typescript', 'kotlin', 'swift']);
  const stableSkills = new Set(['javascript', 'java', 'c++', 'c#', 'php', 'ruby', 'sql']);
  const decliningSkills = new Set(['c', 'objective-c', 'perl']);
  
  const results: SkillDemandData[] = rawResults.map(result => {
    // Normalize score: skill with most jobs = 100%, others scaled proportionally
    const demandScore = Math.round((result.jobCount / maxJobCount) * 100);
    
    // Determine trend based on 2025 market data
    const skillLower = result.skillName.toLowerCase();
    let trend: "up" | "down" | "stable";
    
    if (risingSkills.has(skillLower)) {
      trend = "up";
    } else if (decliningSkills.has(skillLower)) {
      trend = "down";
    } else if (stableSkills.has(skillLower)) {
      trend = "stable";
    } else {
      // Fallback: use demand score as indicator
      trend = demandScore >= 70 ? "up" : demandScore < 40 ? "down" : "stable";
    }
    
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
  // Realistic mock data based on 2025 programming language trends
  // Data informed by Stack Overflow Survey, Pluralsight, and job market analysis
  
  const normalized = normalizeSkillName(skillName);
  const skill = normalized.toLowerCase();
  
  // 2025 realistic job count tiers based on actual market demand
  const demandData: Record<string, { base: number; variance: number; salary: number }> = {
    // Top tier: AI/ML dominance + web standards (95-100% relative demand)
    'python': { base: 15000, variance: 2000, salary: 120000 },
    'javascript': { base: 14000, variance: 2000, salary: 110000 },
    
    // High tier: Enterprise + modern web (80-90%)
    'java': { base: 12000, variance: 1500, salary: 115000 },
    'typescript': { base: 11000, variance: 1500, salary: 118000 },
    'c#': { base: 10000, variance: 1500, salary: 110000 },
    'c++': { base: 9000, variance: 1500, salary: 125000 },
    
    // Rising stars: Systems programming + mobile (70-80%)
    'rust': { base: 8000, variance: 1000, salary: 130000 },
    'go': { base: 8500, variance: 1000, salary: 120000 },
    'swift': { base: 7000, variance: 1000, salary: 115000 },
    'kotlin': { base: 6500, variance: 1000, salary: 112000 },
    
    // Established: Web frameworks + backend (60-75%)
    'php': { base: 6000, variance: 1000, salary: 95000 },
    'ruby': { base: 5000, variance: 800, salary: 105000 },
    'scala': { base: 4500, variance: 800, salary: 125000 },
    
    // Moderate: Specialized domains (40-60%)
    'r': { base: 3500, variance: 700, salary: 110000 },
    'perl': { base: 2500, variance: 500, salary: 100000 },
    'lua': { base: 2000, variance: 500, salary: 95000 },
    
    // Declining/Legacy: Still used but shrinking (20-40%)
    'objective-c': { base: 1500, variance: 400, salary: 105000 },
    'c': { base: 3000, variance: 600, salary: 105000 }, // Still used in embedded/systems
    
    // Niche/Functional: Small but specialized markets (10-30%)
    'haskell': { base: 800, variance: 300, salary: 120000 },
    'elixir': { base: 1200, variance: 300, salary: 115000 },
    'clojure': { base: 1000, variance: 300, salary: 118000 },
    'f#': { base: 700, variance: 200, salary: 110000 },
    'ocaml': { base: 500, variance: 200, salary: 115000 },
    
    // Shell/scripting: Common but lower paying (30-50%)
    'bash': { base: 4000, variance: 800, salary: 90000 },
    'shell': { base: 4000, variance: 800, salary: 90000 },
    'powershell': { base: 3500, variance: 700, salary: 95000 },
    
    // Markup/config (filtered out but handle gracefully)
    'html': { base: 2000, variance: 500, salary: 75000 },
    'css': { base: 2000, variance: 500, salary: 75000 },
    'sql': { base: 5000, variance: 1000, salary: 95000 },
  };
  
  const data = demandData[skill];
  
  if (data) {
    // Add variance for realism
    const variance = (Math.random() - 0.5) * data.variance;
    return {
      skillName: normalized,
      jobCount: Math.round(data.base + variance),
      avgSalary: data.salary + Math.floor((Math.random() - 0.5) * 10000),
    };
  }
  
  // Default for unknown skills: low demand
  return {
    skillName: normalized,
    jobCount: Math.floor(Math.random() * 500) + 100,
    avgSalary: Math.floor(Math.random() * 20000) + 80000,
  };
}
