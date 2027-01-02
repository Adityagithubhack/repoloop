import assert from "node:assert/strict";
import test from "node:test";
import { categorise, parseGitHubRepo, withFreshCategory } from "../lib/repos.ts";

test("a portfolio with game modes is still a website", () => {
  assert.equal(
    categorise({
      name: "portfolio",
      description: "Personal portfolio with a game mode and an AI chat widget",
      language: "TypeScript",
      topics: ["portfolio", "nextjs"],
    }),
    "Website",
  );
});

test("a telegram bot is filed under bots", () => {
  assert.equal(
    categorise({
      name: "telegram-vip-bot",
      description: "Paid access bot for Telegram channels",
      language: "Python",
      topics: ["telegram", "aiogram"],
    }),
    "Bot / Automation",
  );
});

test("an uptime monitor is a tool, not a website", () => {
  assert.equal(
    categorise({
      name: "pulsewatch",
      description: "Uptime monitoring with alerts and a status page",
      language: "TypeScript",
      topics: ["monitoring", "uptime"],
    }),
    "Tools / CLI",
  );
});

test("an AI project beats a passing website mention", () => {
  assert.equal(
    categorise({
      name: "twiggy-genie",
      description: "AI ordering assistant with an MCP server and a web app",
      language: "TypeScript",
      topics: ["llm", "mcp"],
    }),
    "AI / ML",
  );
});

test("a repo review exchange is filed as a developer tool", () => {
  assert.equal(
    categorise({
      name: "repoloop",
      description: "Discover projects by category and exchange honest code reviews",
      language: "TypeScript",
      topics: ["code-review", "repository-discovery"],
    }),
    "Tools / CLI",
  );
});

test("an ai topic really counts, so Brahma stays AI / ML", () => {
  assert.equal(
    categorise({
      name: "Automation-Hub-Brahma",
      description: "Brahma — YouTube creation & growth workspace. AI prepares, human approves.",
      language: "TypeScript",
      topics: ["ai", "automation", "creator-tools", "nextjs", "supabase", "youtube"],
    }),
    "AI / ML",
  );
});

test("the README opening files a repo with a vague description", () => {
  assert.equal(
    categorise({
      name: "sentinel",
      description: "My project",
      language: "Python",
      topics: [],
      readme: "# Sentinel\nA penetration testing and vulnerability scanning toolkit.",
    }),
    "Cyber Security",
  );
});

test("a long README cannot outvote the name and topics", () => {
  assert.equal(
    categorise({
      name: "portfolio",
      description: "Personal portfolio",
      language: "TypeScript",
      topics: ["portfolio"],
      readme:
        "Built with machine learning, deep learning, llm, gpt, neural networks, " +
        "computer vision, nlp, openai, tensorflow, pytorch and rag ideas in mind.",
    }),
    "Website",
  );
});

test("a stored repo filed as Other gets its real category back", () => {
  const repo = withFreshCategory({
    fullName: "Adityagithubhack/repoloop",
    name: "repoloop",
    owner: "Adityagithubhack",
    ownerAvatar: "",
    description:
      "Get real reviews on your GitHub repos. Discover projects by category, " +
      "save playlists, and exchange honest feedback.",
    language: "TypeScript",
    stars: 1,
    forks: 0,
    topics: [],
    url: "https://github.com/Adityagithubhack/repoloop",
    homepage: "https://repoloop.vercel.app",
    category: "Other",
    updatedAt: "2026-12-31T11:10:32Z",
  });
  assert.equal(repo.category, "Tools / CLI");
});

test("unknown projects land in Other", () => {
  assert.equal(
    categorise({ name: "notes", description: "Some experiments", language: null, topics: [] }),
    "Other",
  );
});

test("plain owner/repo and full links both parse", () => {
  assert.equal(parseGitHubRepo("owner/repo"), "owner/repo");
  assert.equal(parseGitHubRepo("https://github.com/owner/repo"), "owner/repo");
  assert.equal(parseGitHubRepo("https://github.com/owner/repo.git"), "owner/repo");
  assert.equal(parseGitHubRepo("not a link"), null);
});

test("links copied from inside a repo still parse", () => {
  assert.equal(
    parseGitHubRepo("https://github.com/owner/repo/tree/main/src"),
    "owner/repo",
  );
  assert.equal(parseGitHubRepo("git@github.com:owner/repo.git"), "owner/repo");
  assert.equal(parseGitHubRepo("https://github.com/owner/repo?tab=readme"), "owner/repo");
  assert.equal(parseGitHubRepo("www.github.com/owner/repo/issues/12"), "owner/repo");
});
