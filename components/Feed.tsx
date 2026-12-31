"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { LANGUAGE_COLOURS, type Category, type RepoCardData } from "@/lib/repos";

const FILTERS: Array<"All" | Category> = [
  "All",
  "Website",
  "AI / ML",
  "Cyber Security",
  "Mobile App",
  "Game",
  "Bot / Automation",
  "Data",
  "Tools / CLI",
  "Other",
];

function RepoCard({ repo }: { repo: RepoCardData }) {
  const colour = repo.language ? LANGUAGE_COLOURS[repo.language] ?? "#8b949e" : "#8b949e";
  return (
    <article className="card">
      <div className="card-top">
        <Image src={repo.ownerAvatar} alt="" width={28} height={28} className="avatar" />
        <div className="card-title">
          <a href={repo.url} target="_blank" rel="noreferrer">
            {repo.owner} / <strong>{repo.name}</strong>
          </a>
          <span className="category">{repo.category}</span>
        </div>
      </div>
      <p className="description">{repo.description}</p>
      {repo.topics.length > 0 && (
        <div className="topics">
          {repo.topics.slice(0, 4).map((topic) => (
            <span key={topic} className="topic">
              {topic}
            </span>
          ))}
        </div>
      )}
      <div className="card-meta">
        {repo.language && (
          <span>
            <i className="dot" style={{ background: colour }} /> {repo.language}
          </span>
        )}
        <span aria-label={`${repo.stars} stars on GitHub`}>★ {repo.stars}</span>
        <span aria-label={`${repo.forks} forks on GitHub`}>⑂ {repo.forks}</span>
        {repo.homepage && (
          <a href={repo.homepage} target="_blank" rel="noreferrer" className="live-link">
            Live site ↗
          </a>
        )}
      </div>
    </article>
  );
}

export default function Feed({ repos }: { repos: RepoCardData[] }) {
  const [filter, setFilter] = useState<"All" | Category>("All");
  const visible = useMemo(
    () => (filter === "All" ? repos : repos.filter((repo) => repo.category === filter)),
    [filter, repos],
  );

  return (
    <section className="feed" aria-label="Repository feed">
      <div className="filters" role="tablist" aria-label="Filter by category">
        {FILTERS.map((item) => (
          <button
            key={item}
            role="tab"
            aria-selected={filter === item}
            className={filter === item ? "chip chip-active" : "chip"}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="empty">No repositories in this category yet. Be the first to add one.</p>
      ) : (
        <div className="grid">
          {visible.map((repo) => (
            <RepoCard key={repo.fullName} repo={repo} />
          ))}
        </div>
      )}
    </section>
  );
}
