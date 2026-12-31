import Feed from "@/components/Feed";
import { getSeedRepos } from "@/lib/repos";

export default async function HomePage() {
  const repos = await getSeedRepos();

  return (
    <main className="shell">
      <header className="nav">
        <span className="logo">
          <span className="logo-mark" aria-hidden="true">
            ↻
          </span>
          RepoLoop
        </span>
        <span className="nav-note">Review exchange for developers</span>
      </header>

      <section className="hero">
        <h1>Your repo deserves a real review.</h1>
        <p>
          Drop in your GitHub repository. RepoLoop reads it, files it under the right
          category on its own, and puts it in front of developers in your field.
          Review their work, and yours gets reviewed in return.
        </p>
        <p className="hero-note">
          Repo submissions are opening soon. The feed below is live, starting with the
          first projects on the platform.
        </p>
      </section>

      <Feed repos={repos} />

      <footer className="footer">
        <span>RepoLoop</span>
        <span>Honest reviews. Voluntary likes. No star farming.</span>
      </footer>
    </main>
  );
}
