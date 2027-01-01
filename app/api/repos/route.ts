import { NextResponse } from "next/server";
import { fetchRepo, parseGitHubRepo } from "@/lib/repos";
import { addRepo, getRepos } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ repos: await getRepos() });
}

export async function POST(request: Request) {
  let body: { url?: unknown };
  try {
    body = (await request.json()) as { url?: unknown };
  } catch {
    return NextResponse.json({ error: "Paste a GitHub repository link." }, { status: 400 });
  }

  const fullName = typeof body.url === "string" ? parseGitHubRepo(body.url) : null;
  if (!fullName) {
    return NextResponse.json(
      { error: "That does not look like a GitHub repository link. Try github.com/owner/repo." },
      { status: 400 },
    );
  }

  const repo = await fetchRepo(fullName);
  if (!repo) {
    return NextResponse.json(
      { error: "We could not find a public repository at that link. Check the link and try again." },
      { status: 404 },
    );
  }

  try {
    const result = await addRepo(repo);
    return NextResponse.json(result, { status: result.alreadyThere ? 200 : 201 });
  } catch {
    return NextResponse.json(
      { error: "Saving failed just now. Please try again in a moment." },
      { status: 500 },
    );
  }
}
