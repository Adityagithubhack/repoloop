import Feed from "@/components/Feed";
import { getSeedRepos } from "@/lib/repos";

export default async function HomePage() {
  const repos = await getSeedRepos();
  return <Feed repos={repos} />;
}
