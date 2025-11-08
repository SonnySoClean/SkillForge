import { Octokit } from "@octokit/rest";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

interface GitHubRepo {
  name: string;
  language: string | null;
  stargazers_count: number;
  size: number;
}

interface ExtractedSkill {
  name: string;
  level: number;
  repoCount: number;
}

// Skills to filter out (too niche or non-programming)
const FILTERED_SKILLS = new Set([
  'batchfile',
  'batch',
  'makefile',
  'dockerfile',
  'yaml',
  'json',
  'markdown',
  'text',
]);

// Check if skill should be included
function shouldIncludeSkill(skill: string): boolean {
  return !FILTERED_SKILLS.has(skill.toLowerCase().trim());
}

export async function extractSkillsFromGitHub(username: string): Promise<ExtractedSkill[]> {
  try {
    const octokit = new Octokit({
      auth: GITHUB_TOKEN,
    });

    // Fetch user's repositories
    const { data: repos } = await octokit.repos.listForUser({
      username,
      type: "owner",
      sort: "updated",
      per_page: 100,
    });

    // Count languages across repos
    const languageCounts = new Map<string, { count: number; totalStars: number; totalSize: number }>();

    for (const repo of repos as GitHubRepo[]) {
      if (repo.language) {
        const current = languageCounts.get(repo.language) || { count: 0, totalStars: 0, totalSize: 0 };
        languageCounts.set(repo.language, {
          count: current.count + 1,
          totalStars: current.totalStars + repo.stargazers_count,
          totalSize: current.totalSize + repo.size,
        });
      }
    }

    // Convert to skills with calculated levels and filter out non-programming languages
    const skills: ExtractedSkill[] = Array.from(languageCounts.entries())
      .filter(([name]) => shouldIncludeSkill(name)) // Filter out Batchfile, YAML, etc.
      .map(([name, stats]) => {
        // Calculate level (1-10) based on repo count, stars, and size
        const repoFactor = Math.min(stats.count / 5, 1) * 4; // Max 4 points from repo count
        const starFactor = Math.min(stats.totalStars / 20, 1) * 3; // Max 3 points from stars
        const sizeFactor = Math.min(stats.totalSize / 10000, 1) * 3; // Max 3 points from size
        
        const level = Math.round(repoFactor + starFactor + sizeFactor) || 1;
        
        return {
          name,
          level: Math.min(Math.max(level, 1), 10),
          repoCount: stats.count,
        };
      })
      .filter(skill => skill.repoCount > 0)
      .sort((a, b) => b.repoCount - a.repoCount);

    return skills;
  } catch (error: any) {
    if (error.status === 404) {
      throw new Error("GitHub user not found");
    }
    throw new Error(`Failed to fetch GitHub data: ${error.message}`);
  }
}
