import assert from "node:assert/strict";
import test from "node:test";
import { categorise, parseGitHubRepo } from "../lib/repos.ts";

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
