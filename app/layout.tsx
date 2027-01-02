import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://repoloop.vercel.app"),
  applicationName: "RepoLoop",
  alternates: { canonical: "/" },
  appleWebApp: {
    capable: true,
    title: "RepoLoop",
    statusBarStyle: "black-translucent",
  },
  title: "RepoLoop — Get real reviews on your GitHub repos",
  description:
    "Submit your GitHub repository, get it auto-categorised, and exchange honest reviews with other developers.",
  openGraph: {
    title: "RepoLoop — Get real reviews on your GitHub repos",
    description:
      "Submit your GitHub repository, get it auto-categorised, and exchange honest reviews with other developers.",
    url: "https://repoloop.vercel.app",
    siteName: "RepoLoop",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "RepoLoop — Get real reviews on your GitHub repos",
    description:
      "Submit your GitHub repository, get it auto-categorised, and exchange honest reviews with other developers.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d1117",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
