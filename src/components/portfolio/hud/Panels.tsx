import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  X,
} from "lucide-react";
import {
  ABOUT,
  CV_DOWNLOAD,
  DESTINATIONS,
  PROFILE,
  PROJECTS,
  SKILLS,
  type Destination,
  type Project,
} from "@/portfolio/data";
import { useNavStore } from "@/game/state";
import { audio } from "@/game/audio";
import { ProjectCover, ProjectGallery, ProjectLogo, ProjectStack } from "./ProjectGallery";

/** Content panel for the active destination. */
export function DestinationPanel() {
  const activeDest = useNavStore((s) => s.activeDest);
  const closeDest = useNavStore((s) => s.closeDest);
  if (!activeDest) return null;
  const dest = DESTINATIONS.find((d) => d.id === activeDest)!;

  return (
    <aside
      key={activeDest}
      className="pointer-events-none absolute inset-x-3 bottom-[9.5rem] z-20 flex max-h-[62dvh] justify-end sm:bottom-24 sm:max-h-[70dvh] lg:inset-x-auto lg:right-6 lg:top-20 lg:bottom-24 lg:w-[25rem] lg:max-h-none lg:items-start"
    >
      <section
        className="destination-panel glass-panel pointer-events-auto relative flex max-h-full w-full flex-col overflow-hidden rounded-2xl animate-in fade-in slide-in-from-bottom-3 duration-300"
        aria-label={dest.name}
      >
        <header className="flex items-start justify-between gap-3 border-b border-border/60 px-5 pb-3 pt-4">
          <div>
            <p className="tech-label">
              Destination {String(dest.index + 1).padStart(2, "0")}
            </p>
            <h2 className="display-heading mt-1 text-xl">{dest.name}</h2>
          </div>
          <button
            className="icon-btn shrink-0"
            aria-label={`Close ${dest.name}`}
            title="Return to island (Esc)"
            onClick={() => {
              audio.blip(440);
              closeDest();
            }}
          >
            <X size={16} />
          </button>
        </header>
        {/* Gradient hairline under the header */}
        <div
          className="pointer-events-none h-px shrink-0"
          style={{
            background:
              "linear-gradient(90deg, transparent, oklch(0.74 0.16 235 / 0.4), oklch(0.66 0.2 292 / 0.4), transparent)",
          }}
        />
        <div className="panel-scroll overflow-y-auto px-5 py-4">
          {activeDest === "launch" && <LaunchBody />}
          {activeDest === "about" && <AboutBody />}
          {activeDest === "projects" && <ProjectsBody />}
          {activeDest === "skills" && <SkillsBody />}
          {activeDest === "contact" && <ContactBody />}
        </div>
      </section>
    </aside>
  );
}

function LaunchBody() {
  const closeDest = useNavStore((s) => s.closeDest);
  const startJourney = useNavStore((s) => s.startJourney);
  return (
    <div>
      <h3 className="display-heading gradient-text text-3xl">{PROFILE.name}</h3>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MapPin size={13} /> {PROFILE.location}
        </span>
        <span className="font-medium text-foreground">{PROFILE.role}</span>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{PROFILE.intro}</p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button className="btn-glass text-xs uppercase tracking-widest" onClick={closeDest}>
          Begin exploring
        </button>
        <button
          className="btn-glow px-4 py-2 text-[0.7rem]"
          onClick={() => {
            closeDest();
            startJourney();
          }}
        >
          Explore my journey
        </button>
        <a
          className="btn-glass px-4 py-2 text-[0.7rem] uppercase tracking-widest"
          href={CV_DOWNLOAD.url}
          download={CV_DOWNLOAD.filename}
        >
          <Download size={14} /> Download CV
        </a>
        <a
          className="icon-btn"
          href={PROFILE.whatsapp.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${PROFILE.whatsapp.number}`}
          title={`WhatsApp ${PROFILE.whatsapp.number}`}
        >
          <MessageCircle size={16} />
        </a>
      </div>
    </div>
  );
}

function AboutBody() {
  return (
    <div>
      {ABOUT.paragraphs.map((p, i) => (
        <p key={i} className="mt-3 text-sm leading-relaxed text-muted-foreground first:mt-0">
          {p}
        </p>
      ))}
      <div className="mt-5 rounded-xl border border-border/70 bg-muted/40 p-4">
        <p className="tech-label inline-flex items-center gap-2">
          <GraduationCap size={14} /> Education
        </p>
        <p className="mt-2 text-sm font-medium">{ABOUT.education}</p>
      </div>
      <div className="mt-5">
        <p className="tech-label">Technical interests</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SKILLS.flatMap((c) => c.items.slice(0, 2)).map((s) => (
            <span
              key={s}
              className="rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProjectsBody() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = PROJECTS.find((p) => p.id === selectedId);

  if (selected) return <ProjectDetail project={selected} onBack={() => setSelectedId(null)} />;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Three projects, in order. Open one for details and the full gallery.
      </p>
      {PROJECTS.map((p, i) => (
        <article
          key={p.id}
          className="rounded-xl border border-border/70 bg-muted/30 p-4 transition-colors hover:border-primary/40"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="tech-label">Project {String(i + 1).padStart(2, "0")}</p>
            {p.link ? (
              <a
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                href={p.link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                {p.link.label} <ExternalLink size={12} />
              </a>
            ) : p.status ? (
              <span className="text-xs text-muted-foreground">{p.status}</span>
            ) : null}
          </div>
          <div className="mt-3">
            <ProjectCover project={p} />
          </div>
          <div className="mt-3 flex items-center gap-3">
            <ProjectLogo project={p} />
            <div>
              <h3 className="text-base font-semibold">{p.title}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">{p.tagline}</p>
            </div>
          </div>
          <button
            className="btn-glass mt-3 px-3 py-1.5 text-[0.7rem] uppercase tracking-widest"
            onClick={() => setSelectedId(p.id)}
          >
            Details & gallery
          </button>
        </article>
      ))}
    </div>
  );
}

function ProjectDetail({ project, onBack }: { project: Project; onBack: () => void }) {
  const closeDest = useNavStore((s) => s.closeDest);
  return (
    <div className="animate-in fade-in slide-in-from-right-2 duration-300">
      <button
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        onClick={onBack}
      >
        <ArrowLeft size={13} /> All projects
      </button>
      <ProjectGallery key={project.id} project={project} />
      <div className="mt-4 flex items-center gap-3">
        <ProjectLogo project={project} />
        <div>
          <h3 className="display-heading text-xl">{project.title}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{project.tagline}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
      <div className="mt-5">
        <p className="tech-label">Tech stack</p>
        <div className="mt-2">
          <ProjectStack project={project} />
        </div>
      </div>
      {project.notes.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {project.notes.map((n) => (
            <li key={n} className="flex items-start gap-2 text-xs text-muted-foreground">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
              {n}
            </li>
          ))}
        </ul>
      )}
      {project.link ? (
        <a
          className="btn-glow mt-5 px-4 py-2 text-[0.7rem]"
          href={project.link.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {project.link.label} <ArrowUpRight size={14} />
        </a>
      ) : project.status ? (
        <p className="mt-5 inline-flex rounded-full border border-border/70 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
          {project.status}
        </p>
      ) : null}
      <button
        className="btn-glass mt-5 block px-3 py-1.5 text-[0.7rem] uppercase tracking-widest"
        onClick={() => {
          closeDest();
        }}
      >
        <ArrowLeft size={12} className="mr-1 inline" /> Return to the 3D world
      </button>
    </div>
  );
}

function SkillsBody() {
  return (
    <div>
      <p className="text-xs text-muted-foreground">
        My confirmed toolkit, grouped by area. Hover or tap the constellation
        floating by this portal in the 3D world to explore it there.
      </p>
      {SKILLS.map((c) => (
        <div key={c.name} className="mt-4">
          <p className="tech-label">{c.name}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {c.items.map((s) => (
              <span
                key={s}
                className="rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs font-medium transition-colors hover:border-primary/50 hover:text-foreground"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ContactBody() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = PROFILE.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    audio.blip(820);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div>
      <p className="text-sm leading-relaxed text-muted-foreground">
        I'm open to software engineering roles and collaborations. If my work
        interests you, get in touch — I read every message.
      </p>

      <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/30 p-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Mail size={15} className="shrink-0 text-primary" />
          <span className="truncate font-mono text-xs sm:text-sm">{PROFILE.email}</span>
        </div>
        <button
          className="icon-btn h-8 w-8 shrink-0"
          aria-label={copied ? "Email copied" : "Copy email address"}
          title={copied ? "Copied!" : "Copy email"}
          onClick={copyEmail}
        >
          {copied ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
        </button>
      </div>
      {copied && <p className="mt-2 text-xs text-primary">Email copied to clipboard.</p>}

      <a
        className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-3 transition-colors hover:border-primary/50"
        href={PROFILE.whatsapp.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open WhatsApp for ${PROFILE.whatsapp.number}`}
      >
        <span className="inline-flex items-center gap-2.5">
          <MessageCircle size={16} className="shrink-0 text-primary" />
          <span>
            <span className="block text-sm font-medium">WhatsApp</span>
            <span className="block font-mono text-xs text-muted-foreground">
              {PROFILE.whatsapp.number}
            </span>
          </span>
        </span>
        <ArrowUpRight size={14} />
      </a>

      <a
        className="btn-glass mt-3 w-full justify-center px-4 py-2.5 text-sm"
        href={CV_DOWNLOAD.url}
        download={CV_DOWNLOAD.filename}
      >
        <Download size={15} /> Download CV
      </a>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <a
          className="btn-glass justify-between px-4 py-2.5 text-sm"
          href={PROFILE.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub <ArrowUpRight size={14} />
        </a>
        <a
          className="btn-glass justify-between px-4 py-2.5 text-sm"
          href={PROFILE.linkedin}
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn <ArrowUpRight size={14} />
        </a>
      </div>
      <p className="tech-label mt-5 text-[0.6rem]">External links open in a new tab</p>
    </div>
  );
}

export type { Destination };
