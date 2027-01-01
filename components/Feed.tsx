"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { LANGUAGE_COLOURS, type Category, type RepoCardData } from "@/lib/repos";

const CATEGORIES: Category[] = [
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

type Filter = "All" | Category;
type Sort = "trending" | "newest" | "recent" | "forks" | "name";

const CATEGORY_COLOURS: Record<Filter, string> = {
  All: "#6e8cff",
  Website: "#38bdf8",
  "AI / ML": "#a78bfa",
  "Cyber Security": "#f87171",
  "Mobile App": "#34d399",
  Game: "#fbbf24",
  "Bot / Automation": "#fb923c",
  Data: "#2dd4bf",
  "Tools / CLI": "#94a3b8",
  Other: "#64748b",
};

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const ICONS = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  explore: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.5-12.5-2 5-5 2 2-5z",
  saved: "M6 3h12v18l-6-4.5L6 21z",
  profile: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm-7 9a7 7 0 0 1 14 0",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.3-4.3",
  plus: "M12 5v14M5 12h14",
  loop: "M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6",
};

function timeAgo(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "updated today";
  if (days === 1) return "updated yesterday";
  if (days < 30) return `updated ${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "updated a month ago" : `updated ${months} months ago`;
}

function Meta({ repo, onShare }: { repo: RepoCardData; onShare: (repo: RepoCardData) => void }) {
  const colour = repo.language ? LANGUAGE_COLOURS[repo.language] ?? "#8b949e" : "#8b949e";
  return (
    <div className="card-meta">
      {repo.language && (
        <span>
          <i className="dot" style={{ background: colour }} /> {repo.language}
        </span>
      )}
      <span aria-label={`${repo.stars} stars on GitHub`}>★ {repo.stars}</span>
      <span aria-label={`${repo.forks} forks on GitHub`}>⑂ {repo.forks}</span>
      <span className="meta-time">{timeAgo(repo.updatedAt)}</span>
      {repo.homepage && (
        <a href={repo.homepage} target="_blank" rel="noreferrer" className="live-link">
          Live site ↗
        </a>
      )}
      <button
        type="button"
        className="share-btn"
        onClick={() => onShare(repo)}
        aria-label={`Share ${repo.fullName}`}
      >
        Share
      </button>
    </div>
  );
}

function Topics({
  repo,
  max,
  activeTopic,
  onPick,
}: {
  repo: RepoCardData;
  max: number;
  activeTopic: string;
  onPick: (topic: string) => void;
}) {
  if (repo.topics.length === 0) return null;
  return (
    <div className="topics">
      {repo.topics.slice(0, max).map((topic) => {
        const active = activeTopic === topic;
        return (
          <button
            key={topic}
            type="button"
            className={active ? "topic topic-btn topic-active" : "topic topic-btn"}
            onClick={() => onPick(topic)}
            aria-pressed={active}
            aria-label={
              active
                ? `Clear the ${topic} topic search`
                : `Search repos tagged ${topic}`
            }
          >
            {topic}
          </button>
        );
      })}
    </div>
  );
}

function RepoCard({ repo, index, activeTopic, onPickTopic, onShare }: { repo: RepoCardData; index: number; activeTopic: string; onPickTopic: (topic: string) => void; onShare: (repo: RepoCardData) => void }) {
  return (
    <article className="card" style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
      <div className="card-top">
        <Image src={repo.ownerAvatar} alt="" width={34} height={34} className="avatar" />
        <div className="card-title">
          <a href={repo.url} target="_blank" rel="noreferrer">
            {repo.owner} / <strong>{repo.name}</strong>
          </a>
          <span className="category" style={{ color: CATEGORY_COLOURS[repo.category], background: `${CATEGORY_COLOURS[repo.category]}1f`, borderColor: `${CATEGORY_COLOURS[repo.category]}45` }}>
            {repo.category}
          </span>
        </div>
      </div>
      <p className="description">{repo.description}</p>
      <Topics repo={repo} max={4} activeTopic={activeTopic} onPick={onPickTopic} />
      <Meta repo={repo} onShare={onShare} />
    </article>
  );
}

function FeaturedCard({ repo, activeTopic, onPickTopic, onShare }: { repo: RepoCardData; activeTopic: string; onPickTopic: (topic: string) => void; onShare: (repo: RepoCardData) => void }) {
  return (
    <article className="featured">
      <div className="featured-main">
        <span className="featured-tag">Featured</span>
        <div className="card-top">
          <Image src={repo.ownerAvatar} alt="" width={44} height={44} className="avatar" />
          <div className="card-title">
            <a href={repo.url} target="_blank" rel="noreferrer" className="featured-name">
              {repo.owner} / <strong>{repo.name}</strong>
            </a>
            <span className="category" style={{ color: CATEGORY_COLOURS[repo.category], background: `${CATEGORY_COLOURS[repo.category]}1f`, borderColor: `${CATEGORY_COLOURS[repo.category]}45` }}>
              {repo.category}
            </span>
          </div>
        </div>
        <p className="featured-description">{repo.description}</p>
        <Topics repo={repo} max={6} activeTopic={activeTopic} onPick={onPickTopic} />
        <Meta repo={repo} onShare={onShare} />
      </div>
      <div className="featured-side">
        <span className="featured-initial" aria-hidden="true">{repo.name.charAt(0).toUpperCase()}</span>
        <span className="featured-lang">{repo.language ?? "Code"}</span>
        <div className="featured-stats">
          <span><strong>★ {repo.stars}</strong><em>stars</em></span>
          <span><strong>⑂ {repo.forks}</strong><em>forks</em></span>
        </div>
      </div>
    </article>
  );
}

export default function Feed({ repos: initialRepos }: { repos: RepoCardData[] }) {
  const [repos, setRepos] = useState(initialRepos);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [sort, setSort] = useState<Sort>("trending");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [storiesScroll, setStoriesScroll] = useState({ left: false, right: true });
  const searchRef = useRef<HTMLInputElement>(null);
  const storiesRef = useRef<HTMLDivElement>(null);

  const updateStoriesScroll = () => {
    const el = storiesRef.current;
    if (!el) return;
    setStoriesScroll({
      left: el.scrollLeft > 4,
      right: el.scrollLeft < el.scrollWidth - el.clientWidth - 4,
    });
  };

  useEffect(() => {
    updateStoriesScroll();
    window.addEventListener("resize", updateStoriesScroll);
    return () => window.removeEventListener("resize", updateStoriesScroll);
  }, []);

  const scrollStories = (direction: 1 | -1) => {
    storiesRef.current?.scrollBy({ left: direction * 320, behavior: "smooth" });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (event.key === "Escape") {
        if (submitOpen) setSubmitOpen(false);
        else if (query) setQuery("");
        return;
      }
      if ((event.key === "/" && !typing) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [submitOpen, query]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([["All", repos.length]]);
    for (const category of CATEGORIES) {
      map.set(category, repos.filter((repo) => repo.category === category).length);
    }
    return map;
  }, [repos]);

  const searching = query.trim().length > 0;

  const visible = useMemo(() => {
    const words = query
      .trim()
      .toLowerCase()
      .split(/[^a-z0-9+#.]+/)
      .filter(Boolean);
    const list = repos.filter((repo) => {
      // Search always looks across every category; the category
      // filter only applies while browsing without a search term.
      if (words.length === 0 && filter !== "All" && repo.category !== filter) return false;
      if (words.length === 0) return true;
      const haystack = [
        repo.fullName,
        repo.owner,
        repo.description,
        repo.language ?? "",
        repo.category,
        ...repo.topics,
      ]
        .join(" ")
        .toLowerCase()
        .replace(/[-_/]+/g, " ");
      // Every word must match somewhere, so "python bot" narrows the
      // feed instead of finding nothing.
      return words.every((word) => haystack.includes(word));
    });
    const sorted = [...list];
    const byName = (a: RepoCardData, b: RepoCardData) =>
      a.fullName.localeCompare(b.fullName);
    if (sort === "trending")
      sorted.sort((a, b) => b.stars - a.stars || b.forks - a.forks || byName(a, b));
    if (sort === "newest")
      sorted.sort(
        (a, b) =>
          (b.submittedAt ?? b.updatedAt).localeCompare(a.submittedAt ?? a.updatedAt) ||
          byName(a, b),
      );
    if (sort === "recent")
      sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || byName(a, b));
    if (sort === "forks")
      sorted.sort((a, b) => b.forks - a.forks || b.stars - a.stars || byName(a, b));
    if (sort === "name") sorted.sort(byName);
    return sorted;
  }, [repos, filter, query, sort]);

  const trending = useMemo(
    () => [...repos].sort((a, b) => b.stars - a.stars || b.forks - a.forks).slice(0, 5),
    [repos],
  );

  const [featured, ...rest] = visible;
  const soon = (what: string) => setToast(`${what} is opening soon.`);
  const openSubmit = () => { setSubmitError(null); setSubmitOpen(true); };
  const submitRepo = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true); setSubmitError(null);
    try {
      const res = await fetch("/api/repos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: repoUrl }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Saving failed just now. Please try again.");
      if (!data.alreadyThere) setRepos((current) => [data.repo, ...current]);
      setFilter("All"); setQuery(""); setRepoUrl(""); setSubmitOpen(false);
      setToast(data.alreadyThere ? "That repo is already in the feed." : "Repo added to the feed.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Saving failed just now. Please try again.");
    } finally { setSubmitting(false); }
  };
  const selectCategory = (item: Filter) => {
    setFilter(item);
    setQuery("");
  };
  const pickTopic = (topic: string) => {
    setQuery((current) => (current === topic ? "" : topic));
  };
  const clearFilters = () => {
    setFilter("All");
    setQuery("");
    setSort("trending");
  };
  const goExplore = () => {
    setFilter("All");
    setQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    searchRef.current?.focus();
  };

  const shareRepo = async (repo: RepoCardData) => {
    const text = `${repo.fullName} on RepoLoop — ${repo.description}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: repo.fullName, text, url: repo.url });
        return;
      }
      await navigator.clipboard.writeText(repo.url);
      setToast("Repo link copied.");
    } catch {
      // The share sheet was closed; nothing to report.
    }
  };

  const navItems = [
    { label: "Feed", icon: ICONS.home, active: true, action: () => selectCategory("All") },
    { label: "Explore", icon: ICONS.explore, active: false, action: goExplore },
    { label: "Playlists", icon: ICONS.saved, active: false, action: () => soon("Playlists") },
    { label: "Profile", icon: ICONS.profile, active: false, action: () => soon("Profiles") },
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <span className="logo">
          <span className="logo-mark" aria-hidden="true">
            <Icon path={ICONS.loop} />
          </span>
          <span className="logo-text">RepoLoop</span>
        </span>

        <nav className="side-nav" aria-label="Main">
          {navItems.map((item) => (
            <button
              key={item.label}
              className={item.active ? "side-link side-link-active" : "side-link"}
              onClick={item.action}
            >
              <Icon path={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="side-section">
          <h2>Categories</h2>
          {(["All", ...CATEGORIES] as Filter[]).map((item) => (
            <button
              key={item}
              className={!searching && filter === item ? "side-cat side-cat-active" : "side-cat"}
              onClick={() => selectCategory(item)}
              aria-pressed={!searching && filter === item}
            >
              <i className="dot" style={{ background: CATEGORY_COLOURS[item] }} />
              <span>{item}</span>
              <em>{counts.get(item) ?? 0}</em>
            </button>
          ))}
        </div>

        <button className="submit-btn" onClick={openSubmit}>
          <Icon path={ICONS.plus} />
          <span>Submit a repo</span>
        </button>
        <p className="side-note">Public GitHub repos only.</p>
      </aside>

      <main className="main">
        <header className="topbar">
          <span className="logo topbar-logo">
            <span className="logo-mark" aria-hidden="true">
              <Icon path={ICONS.loop} />
            </span>
            RepoLoop
          </span>
          <label className="search">
            <Icon path={ICONS.search} />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search all categories"
              aria-label="Search repositories"
            />
            {query && (
              <button className="search-clear" onClick={() => setQuery("")} aria-label="Clear search">
                ×
              </button>
            )}
          </label>
          <button className="topbar-submit" onClick={openSubmit}>
            <Icon path={ICONS.plus} />
            <span>Submit</span>
          </button>
        </header>

        <section className="hero">
          <span className="hero-eyebrow">Repo discovery · Review exchange</span>
          <h1>Your repo deserves a real review.</h1>
          <p>
            Drop in your repository. RepoLoop files it under the right category and
            puts it in front of developers in your field. Review their work, and
            yours gets reviewed in return.
          </p>
          <div className="hero-stats">
            <span className="stat-chip">
              <strong>{repos.length}</strong> repos in the feed
            </span>
            <span className="stat-chip">
              <strong>{CATEGORIES.filter((c) => (counts.get(c) ?? 0) > 0).length}</strong>{" "}
              categories live
            </span>
            <span className="stat-chip">Honest reviews, voluntary likes</span>
          </div>
        </section>

        <div
          className={`stories-wrap${storiesScroll.left ? " can-scroll-left" : ""}${
            storiesScroll.right ? " can-scroll-right" : ""
          }`}
        >
          <button
            className="stories-arrow stories-arrow-left"
            onClick={() => scrollStories(-1)}
            aria-label="Scroll categories left"
            tabIndex={storiesScroll.left ? 0 : -1}
          >
            ‹
          </button>
          <div
            className="stories"
            role="tablist"
            aria-label="Filter by category"
            ref={storiesRef}
            onScroll={updateStoriesScroll}
          >
          {(["All", ...CATEGORIES] as Filter[]).map((item) => (
            <button
              key={item}
              role="tab"
              aria-selected={!searching && filter === item}
              className={!searching && filter === item ? "story story-active" : "story"}
              onClick={() => selectCategory(item)}
            >
              <span
                className="story-ring"
                style={{ borderColor: CATEGORY_COLOURS[item] }}
              >
                <span className="story-initial">
                  {item === "All" ? "∞" : item.charAt(0)}
                </span>
              </span>
              <span className="story-label">{item}</span>
            </button>
          ))}
          </div>
          <button
            className="stories-arrow stories-arrow-right"
            onClick={() => scrollStories(1)}
            aria-label="Scroll categories right"
            tabIndex={storiesScroll.right ? 0 : -1}
          >
            ›
          </button>
        </div>

        <section className="feed" aria-label="Repository feed">
          <div className="feed-head">
            <div>
              <h2>
                {searching
                  ? `Results for "${query.trim()}"`
                  : filter === "All"
                    ? "For you"
                    : filter}
              </h2>
              <p className="feed-note">
                {searching
                  ? `Searching all categories · ${visible.length} ${
                      visible.length === 1 ? "repo" : "repos"
                    } found`
                  : filter === "All"
                    ? `${visible.length} ${visible.length === 1 ? "repo" : "repos"}`
                    : `${visible.length} of ${repos.length} repos`}
                {(searching || filter !== "All" || sort !== "trending") && (
                  <>
                    {" · "}
                    <button
                      type="button"
                      className="feed-clear"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </button>
                  </>
                )}
              </p>
            </div>
            <label className="sort">
              <span>Sort</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
                aria-label="Sort repositories"
              >
                <option value="trending">Trending</option>
                <option value="newest">Newest here</option>
                <option value="recent">Recently updated</option>
                <option value="forks">Most forks</option>
                <option value="name">Name A to Z</option>
              </select>
            </label>
          </div>

          {visible.length === 0 ? (
            <div className="empty">
              <p>
                {searching
                  ? `Nothing matches "${query.trim()}" in any category yet. Try a shorter word, a topic, or a language.`
                  : "No repositories in this category yet. Be the first to add one."}
              </p>
              {searching ? (
                <button className="empty-clear" onClick={() => setQuery("")}>
                  Clear search
                </button>
              ) : (
                filter !== "All" && (
                  <button className="empty-clear" onClick={clearFilters}>
                    Show everything
                  </button>
                )
              )}
            </div>
          ) : (
            <>
              {featured && <FeaturedCard repo={featured} activeTopic={query} onPickTopic={pickTopic} onShare={shareRepo} />}
              {rest.length > 0 && (
                <div className="grid">
                  {rest.map((repo, index) => (
                    <RepoCard key={repo.fullName} repo={repo} index={index} activeTopic={query} onPickTopic={pickTopic} onShare={shareRepo} />
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        <footer className="footer">
          <span>RepoLoop</span>
          <span>Honest reviews. Voluntary likes. No star farming.</span>
        </footer>
      </main>

      <aside className="rail">
        <section className="rail-card">
          <h2>Trending now</h2>
          {trending.map((repo, index) => (
            <a
              key={repo.fullName}
              className="rail-repo"
              href={repo.url}
              target="_blank"
              rel="noreferrer"
            >
              <span className="rail-rank">{String(index + 1).padStart(2, "0")}</span>
              <Image src={repo.ownerAvatar} alt="" width={30} height={30} className="avatar" />
              <span className="rail-repo-text">
                <strong>{repo.name}</strong>
                <em>
                  {repo.category} · ★ {repo.stars}
                </em>
              </span>
            </a>
          ))}
        </section>

        <section className="rail-card">
          <h2>How it works</h2>
          <ol className="how">
            <li><span>1</span>Add your repository and it gets categorised automatically.</li>
            <li><span>2</span>Review repos in your field with real, structured feedback.</li>
            <li><span>3</span>Your repo enters the queue and gets reviewed in return.</li>
          </ol>
          <p className="rail-note">Likes stay voluntary, always.</p>
        </section>
      </aside>

      <nav className="tabbar" aria-label="Main">
        {navItems.slice(0, 2).map((item) => (
          <button
            key={item.label}
            className={item.active ? "tab tab-active" : "tab"}
            onClick={item.action}
          >
            <Icon path={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
        <button className="tab tab-submit" onClick={openSubmit} aria-label="Submit a repo">
          <span className="tab-submit-mark">
            <Icon path={ICONS.plus} />
          </span>
          <span>Submit</span>
        </button>
        {navItems.slice(2).map((item) => (
          <button
            key={item.label}
            className={item.active ? "tab tab-active" : "tab"}
            onClick={item.action}
          >
            <Icon path={item.icon} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {submitOpen && (
        <div className="modal-backdrop" onClick={() => !submitting && setSubmitOpen(false)}>
          <form className="submit-modal" onSubmit={submitRepo} onClick={(e) => e.stopPropagation()} aria-label="Submit a repository">
            <button type="button" className="modal-close" onClick={() => setSubmitOpen(false)} aria-label="Close">×</button>
            <h2>Submit a repo</h2>
            <p>Paste a public GitHub repository link. RepoLoop fetches its details, files it under a category, and adds it to the feed.</p>
            <label className="submit-label" htmlFor="repo-url">GitHub repository link</label>
            <input id="repo-url" className="submit-input" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="github.com/owner/repo" autoFocus required />
            {submitError && <p className="submit-error" role="alert">{submitError}</p>}
            <button className="submit-confirm" type="submit" disabled={submitting}>{submitting ? "Adding your repo…" : "Add to the feed"}</button>
          </form>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
