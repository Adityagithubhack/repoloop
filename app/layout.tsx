import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RepoLoop — Get real reviews on your GitHub repos",
  description:
    "Submit your GitHub repository, get it auto-categorised, and exchange honest reviews with other developers.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
