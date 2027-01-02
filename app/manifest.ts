import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "RepoLoop",
    short_name: "RepoLoop",
    lang: "en",
    scope: "/",
    categories: ["developer", "productivity", "social"],
    description:
      "Submit your GitHub repository, get it auto-categorised, and exchange honest reviews with other developers.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d1117",
    theme_color: "#0d1117",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
