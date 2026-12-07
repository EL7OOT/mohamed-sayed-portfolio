import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      {
        title: "Mohamed Sayed — Software Engineer | Interactive 3D Portfolio",
      },
      {
        name: "description",
        content:
          "Step into Mohamed Sayed's digital universe: an interactive 3D portfolio with projects, skills and contact for a software engineer based in Assiut, Egypt.",
      },
      {
        property: "og:title",
        content: "Mohamed Sayed — Software Engineer | Interactive 3D Portfolio",
      },
      {
        property: "og:description",
        content:
          "Explore a floating island in a digital universe: projects, skills and contact of Mohamed Sayed, software engineer.",
      },
      { property: "og:type", content: "website" },
      {
        property: "og:image",
        content: "https://kindly-unknown-project.lovable.app/og-mohamed-sayed.jpg",
      },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Mohamed Sayed — Software Engineer | Interactive 3D Portfolio",
      },
      {
        name: "twitter:description",
        content:
          "Explore a floating island in a digital universe: projects, skills and contact of Mohamed Sayed, software engineer.",
      },
      {
        name: "twitter:image",
        content: "https://kindly-unknown-project.lovable.app/og-mohamed-sayed.jpg",
      },
    ],
  }),
  component: Index,
});

/**
 * The 3D world lives behind a dynamic import so three.js never enters the
 * server/SSR module graph — this route is client-only.
 */
function Index() {
  const [App, setApp] = useState<ComponentType | null>(null);

  useEffect(() => {
    let mounted = true;
    import("@/components/portfolio/PortfolioApp").then((m) => {
      if (mounted) setApp(() => m.default);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return App ? <App /> : <BootScreen />;
}

function BootScreen() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background">
      <p className="tech-label">Mohamed Sayed — Software Engineer</p>
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
    </div>
  );
}
