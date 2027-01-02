import { get, put } from "@vercel/blob";
import { getSeedRepos, withFreshCategory, type RepoCardData } from "@/lib/repos";

export interface StoredRepo extends RepoCardData {
  submittedAt: string;
}

const STORE_PATH = "repoloop/repos.json";

function hasStore(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function readStored(): Promise<StoredRepo[] | null> {
  const result = await get(STORE_PATH, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const text = await new Response(result.stream).text();
  const data = JSON.parse(text) as { repos?: StoredRepo[] };
  return Array.isArray(data.repos) ? data.repos : [];
}

async function writeStored(repos: StoredRepo[]): Promise<void> {
  await put(STORE_PATH, JSON.stringify({ repos }), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });
}

export async function getRepos(): Promise<StoredRepo[]> {
  if (!hasStore()) {
    const seeds = await getSeedRepos();
    return seeds.map((repo) => ({ ...repo, submittedAt: repo.updatedAt }));
  }
  try {
    const stored = await readStored();
    if (stored && stored.length > 0) {
      // Re-file anything an older, weaker categoriser got wrong, and
      // save the fix so the stored copy is right from now on.
      const refreshed = stored.map(withFreshCategory);
      if (refreshed.some((repo, i) => repo.category !== stored[i].category)) {
        try {
          await writeStored(refreshed);
        } catch {
          // The feed still shows the corrected categories either way.
        }
      }
      return refreshed;
    }
    const seeds = await getSeedRepos();
    const migrated = seeds.map((repo) => ({
      ...repo,
      submittedAt: new Date().toISOString(),
    }));
    if (migrated.length > 0) await writeStored(migrated);
    return migrated;
  } catch {
    const seeds = await getSeedRepos();
    return seeds.map((repo) => ({ ...repo, submittedAt: repo.updatedAt }));
  }
}

export async function addRepo(
  repo: RepoCardData,
): Promise<{ repo: StoredRepo; alreadyThere: boolean }> {
  const repos = await getRepos();
  const existing = repos.find(
    (item) => item.fullName.toLowerCase() === repo.fullName.toLowerCase(),
  );
  if (existing) return { repo: existing, alreadyThere: true };
  const stored: StoredRepo = { ...repo, submittedAt: new Date().toISOString() };
  if (hasStore()) await writeStored([stored, ...repos]);
  return { repo: stored, alreadyThere: false };
}
