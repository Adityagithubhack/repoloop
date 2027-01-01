import Feed from "@/components/Feed";
import { getRepos } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const repos = await getRepos();
  return <Feed repos={repos} />;
}
