export type Category =
  | "Website"
  | "AI / ML"
  | "Cyber Security"
  | "Mobile App"
  | "Game"
  | "Bot / Automation"
  | "Data"
  | "Tools / CLI"
  | "Other";

export interface RepoCardData {
  fullName: string;
  name: string;
  owner: string;
  ownerAvatar: string;
  description: string;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  url: string;
  homepage: string | null;
  category: Category;
  updatedAt: string;
  submittedAt?: string;
}

const SEED_REPOS = [
  "Adityagithubhack/Automation-Hub-Brahma",
  "Adityagithubhack/twiggy-genie",
  "Adityagithubhack/pulsewatch",
  "Adityagithubhack/telegram-vip-bot",
  "Adityagithubhack/portfolio",
];

const CATEGORY_SIGNALS: Array<{ category: Category; words: string[] }> = [
  {
    category: "Cyber Security",
    words: ["security", "cyber", "pentest", "penetration testing", "vulnerability", "exploit", "ctf", "malware", "phishing", "encryption", "firewall", "osint"],
  },
  {
    category: "Bot / Automation",
    words: ["telegram", "discord bot", "-bot", "telegrambot", "chatbot", "workflow automation", "task automation", "scraper", "web scraping", "cron"],
  },
  {
    category: "AI / ML",
    words: [" ai ", "ai-", "machine-learning", "machine learning", "deep learning", "llm", "gpt", "neural", "genie", "mcp", "computer vision", "nlp", "chatgpt", "openai", "tensorflow", "pytorch", "rag"],
  },
  {
    category: "Mobile App",
    words: ["android", "ios", "flutter", "react-native", "mobile app", "kotlin", "swiftui", "dart"],
  },
  {
    category: "Game",
    words: ["game", "unity", "godot", "pygame", "gamedev", "2d game", "3d game", "multiplayer"],
  },
  {
    category: "Data",
    words: ["dataset", "data pipeline", "visualization", "visualisation", "etl", "analytics", "data analysis", "pandas", "dashboard data"],
  },
  {
    category: "Tools / CLI",
    words: ["cli", "command line", "utility", "monitoring", "observability", "uptime", "file-manager", "devops", "developer tool", "terminal", "code review", "code reviews", "repo review", "repository discovery", "review exchange", "reviews on your", "honest feedback"],
  },
  {
    category: "Website",
    words: ["portfolio", "website", "landing page", "frontend", "web app", "nextjs", "react", "ecommerce", "e-commerce", "blog"],
  },
];

export interface CategorySignals {
  name: string;
  description: string;
  language: string | null;
  topics: string[];
  readme?: string;
}

function normalise(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[-_/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ` ${cleaned} `;
}

/**
 * Score every category instead of taking the first keyword that matches.
 * The repo name and its topics say the most about a project, the
 * description says less, so they carry different weights. This stops a
 * passing mention in a long description from filing a repo wrongly.
 */
export function categorise(signals: CategorySignals): Category {
  // The README opening helps when a description is vague, but it is long
  // and mentions many things in passing, so its say is capped: it can
  // break a tie, never outvote the name and topics.
  const fields: Array<{ text: string; weight: number; cap?: number }> = [
    { text: normalise(signals.name), weight: 3 },
    { text: normalise(signals.topics.join(" ")), weight: 3 },
    { text: normalise(signals.description), weight: 1 },
    { text: normalise((signals.readme ?? "").slice(0, 4000)), weight: 1, cap: 2 },
    { text: normalise(signals.language ?? ""), weight: 1 },
  ];
  let best: Category = "Other";
  let bestScore = 0;
  for (const { category, words } of CATEGORY_SIGNALS) {
    let score = 0;
    // Some signals normalise to the same text ("ai" and "ai-"); count
    // each distinct signal once so duplicates cannot inflate a score.
    const signals = [...new Set(words.map(normalise))];
    for (const field of fields) {
      let fieldScore = 0;
      for (const word of signals) {
        if (field.text.includes(word)) fieldScore += field.weight;
      }
      score += field.cap ? Math.min(fieldScore, field.cap) : fieldScore;
    }
    if (score > bestScore) {
      best = category;
      bestScore = score;
    }
  }
  return best;
}

interface GitHubRepo {
  full_name: string;
  name: string;
  owner: { login: string; avatar_url: string };
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  html_url: string;
  homepage: string | null;
  updated_at: string;
  private: boolean;
}

export function parseGitHubRepo(input: string): string | null {
  // Accept the links people actually copy: the repo page, a file or branch
  // page inside it, the SSH clone address, and plain owner/repo.
  const value = input
    .trim()
    .replace(/^git@github\.com:/i, "github.com/")
    .replace(/[?#].*$/, "")
    .replace(/\.git$/i, "")
    .replace(/\/$/, "");
  const match =
    value.match(
      /^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:\/.*)?$/i,
    ) ?? value.match(/^([\w.-]+)\/([\w.-]+)$/);
  if (!match) return null;
  const [, owner, repo] = match;
  if (owner === "." || owner === ".." || repo === "." || repo === "..") return null;
  return `${owner}/${repo}`;
}

/**
 * Re-run the categoriser over a repo we already hold, so improvements to
 * the signals also fix repos that were filed earlier.
 */
export function withFreshCategory<T extends RepoCardData>(repo: T): T {
  return {
    ...repo,
    category: categorise({
      name: repo.name,
      description: repo.description,
      language: repo.language,
      topics: repo.topics,
    }),
  };
}

async function fetchReadme(fullName: string): Promise<string> {
  try {
    const res = await fetch(`https://api.github.com/repos/${fullName}/readme`, {
      headers: { Accept: "application/vnd.github.raw+json" },
      cache: "no-store",
    });
    if (!res.ok) return "";
    return (await res.text()).slice(0, 4000);
  } catch {
    return "";
  }
}

export async function fetchRepo(fullName: string): Promise<RepoCardData | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${fullName}`, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const repo = (await res.json()) as GitHubRepo;
    if (repo.private) return null;
    const topics = repo.topics ?? [];
    const readme = await fetchReadme(repo.full_name);
    return {
      fullName: repo.full_name,
      name: repo.name,
      owner: repo.owner.login,
      ownerAvatar: repo.owner.avatar_url,
      description: repo.description ?? "No description yet.",
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      topics,
      url: repo.html_url,
      homepage: repo.homepage || null,
      category: categorise({
        name: repo.name,
        description: repo.description ?? "",
        language: repo.language,
        topics,
        readme,
      }),
      updatedAt: repo.updated_at,
    };
  } catch {
    return null;
  }
}

export async function getSeedRepos(): Promise<RepoCardData[]> {
  const repos = await Promise.all(SEED_REPOS.map(fetchRepo));
  return repos.filter((repo): repo is RepoCardData => repo !== null);
}

export const LANGUAGE_COLOURS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Go: "#00ADD8",
  Rust: "#dea584",
  "C++": "#f34b7d",
  Dart: "#00B4AB",
  Shell: "#89e051",
};
