import {
  ArrowUpRight,
  Copy,
  Download,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { useState } from "react";
import { ABOUT, CV_DOWNLOAD, PROFILE, PROJECTS, SKILLS } from "@/portfolio/data";
import { ProjectCover, ProjectStack } from "./ProjectGallery";

/**
 * Static fallback shown when WebGL is unavailable. Same content, no 3D —
 * the portfolio must never become inaccessible.
 */
export function FallbackSite() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-5 py-16">
      <header>
        <p className="tech-label">Digital universe — simplified version</p>
        <h1 className="display-heading gradient-text mt-3 text-4xl sm:text-6xl">{PROFILE.name}</h1>
        <a
          className="btn-glass mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm"
          href={CV_DOWNLOAD.url}
          download={CV_DOWNLOAD.filename}
        >
          <Download size={15} />
          Download CV
        </a>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{PROFILE.role}</span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={13} /> {PROFILE.location}
          </span>
        </p>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">{PROFILE.intro}</p>
        <p className="mt-3 text-xs text-muted-foreground">
          This device can't render the interactive 3D universe — here is everything it contains.
        </p>
      </header>

      <section className="mt-14">
        <p className="tech-label">01 — About me</p>
        <div className="mt-3 space-y-3">
          {ABOUT.paragraphs.map((p, i) => (
            <p key={i} className="text-sm leading-relaxed text-muted-foreground">{p}</p>
          ))}
        </div>
        <p className="mt-4 inline-flex items-center gap-2 text-sm">
          <GraduationCap size={15} className="text-primary" /> {ABOUT.education}
        </p>
      </section>

      <section className="mt-12">
        <p className="tech-label">02 — Projects</p>
        <div className="mt-4 flex flex-col gap-4">
          {PROJECTS.map((p) => (
            <article key={p.id} className="glass-panel rounded-2xl p-5">
              <ProjectCover project={p} />
              <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">{p.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
              <div className="mt-4">
                <ProjectStack project={p} />
              </div>
              {p.link ? (
                <a
                  className="btn-glass mt-4 px-4 py-2 text-xs"
                  href={p.link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {p.link.label} <ArrowUpRight size={13} className="inline" />
                </a>
              ) : p.status ? (
                <p className="mt-4 text-xs text-muted-foreground">{p.status}</p>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <p className="tech-label">03 — Skills</p>
        {SKILLS.map((c) => (
          <div key={c.name} className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-foreground/80">{c.name}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {c.items.map((s) => (
                <span key={s} className="rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-12">
        <p className="tech-label">04 — Contact</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          I'm open to software engineering roles and collaborations — get in touch.
        </p>
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/30 p-3">
          <span className="inline-flex min-w-0 items-center gap-2.5">
            <Mail size={15} className="shrink-0 text-primary" />
            <span className="truncate font-mono text-xs sm:text-sm">{PROFILE.email}</span>
          </span>
          <button className="icon-btn h-8 w-8" aria-label="Copy email" onClick={copyEmail}>
            <Copy size={14} />
          </button>
        </div>
        {copied && <p className="mt-2 text-xs text-primary">Email copied to clipboard.</p>}
        <a
          className="btn-glass mt-3 flex justify-between px-4 py-2.5 text-sm"
          href={PROFILE.whatsapp.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="inline-flex items-center gap-2">
            <MessageCircle size={15} /> WhatsApp {PROFILE.whatsapp.number}
          </span>
          <ArrowUpRight size={14} />
        </a>
        <a
          className="btn-glass mt-3 inline-flex items-center gap-2 px-4 py-2.5 text-sm"
          href={CV_DOWNLOAD.url}
          download={CV_DOWNLOAD.filename}
        >
          <Download size={15} /> Download CV
        </a>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a className="btn-glass justify-between px-4 py-2.5 text-sm" href={PROFILE.github} target="_blank" rel="noopener noreferrer">
            GitHub <ArrowUpRight size={14} />
          </a>
          <a className="btn-glass justify-between px-4 py-2.5 text-sm" href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <ArrowUpRight size={14} />
          </a>
        </div>
      </section>
    </div>
  );
}
