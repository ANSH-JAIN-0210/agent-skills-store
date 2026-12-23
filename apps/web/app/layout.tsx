import "./style.css";
import { Layers, GitFork } from "lucide-react";
export const metadata = {
  title: "Agent Skills Store • Open skill registry",
  description:
    "Search reusable agent skills, inspect provenance and preview local installs.",
  openGraph: {
    images: ["https://agent-skills-store.onrender.com/preview.png"],
    title: "Agent Skills Store",
    description: "Discover open agent skills with pinned sources.",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <a className="brand" href="/">
              <Layers size={29} strokeWidth={2.6} />
              Agent Skills Store
            </a>
            <a href="/#catalog">Explore</a>
            <a href="/docs">Docs</a>
            <a
              className="git"
              href="https://github.com/ANSH-JAIN-0210/agent-skills-store"
            >
              <GitFork size={17} /> GitHub ↗
            </a>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
