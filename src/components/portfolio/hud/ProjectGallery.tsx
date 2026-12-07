import { useState } from "react";
import type { Project } from "@/portfolio/data";

export function ProjectLogo({ project }: { project: Project }) {
  return (
    <img
      src={project.logo.src}
      alt={project.logo.alt}
      className="h-10 w-10 shrink-0 rounded-lg object-contain"
      loading="lazy"
      decoding="async"
    />
  );
}

/** Real cover screenshot, shown at its natural aspect ratio without cropping. */
export function ProjectCover({ project }: { project: Project }) {
  const cover = project.images[0]!;
  return (
    <img
      src={cover.src}
      alt={cover.alt}
      width={cover.width}
      height={cover.height}
      className="h-auto w-full rounded-lg border border-border/60 object-contain"
      loading="lazy"
      decoding="async"
    />
  );
}

export function ProjectStack({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {project.stack.map((item) => (
        <span
          key={item}
          className="rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 font-mono text-[0.65rem] text-muted-foreground"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

/** Cover + complete gallery. Wide and phone screenshots retain their real ratios. */
export function ProjectGallery({ project }: { project: Project }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = project.images[selectedIndex] ?? project.images[0]!;

  return (
    <div className="mt-4" aria-label={`${project.title} screenshot gallery`}>
      <div className="flex min-h-36 items-center justify-center rounded-xl border border-border/70 bg-muted/30 p-2">
        <img
          key={selected.src}
          src={selected.src}
          alt={selected.alt}
          width={selected.width}
          height={selected.height}
          className="h-auto max-h-[24rem] w-auto max-w-full rounded-lg object-contain"
          decoding="async"
        />
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground" aria-live="polite">
        {selected.alt}
      </p>
      <div className="mt-3 grid grid-cols-4 gap-2" aria-label="Choose a screenshot">
        {project.images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            className="rounded-lg border border-border/70 bg-muted/30 p-1 transition-colors hover:border-primary/50 aria-pressed:border-primary aria-pressed:bg-accent/50"
            aria-label={`Show ${image.alt}`}
            aria-pressed={selectedIndex === index}
            onClick={() => setSelectedIndex(index)}
          >
            <img
              src={image.src}
              alt=""
              width={image.width}
              height={image.height}
              className="h-14 w-full rounded object-contain"
              loading="lazy"
              decoding="async"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
