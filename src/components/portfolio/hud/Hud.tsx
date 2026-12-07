import { Accessibility, Download, Home, Volume2, VolumeX, X } from "lucide-react";
import { CV_DOWNLOAD, DESTINATIONS, type DestinationId } from "@/portfolio/data";
import { useNavStore } from "@/game/state";
import { journeyProgress } from "@/game/nav";
import { audio } from "@/game/audio";
import { DestinationPanel } from "./Panels";
import logoAsset from "@/assets/mohamed-sayed-logo.png.asset.json";

const SHORT: Record<DestinationId, string> = {
  launch: "Launch",
  about: "About",
  projects: "Projects",
  skills: "Skills",
  contact: "Contact",
};

export function Hud() {
  const phase = useNavStore((s) => s.phase);
  if (phase !== "world") return null;
  return (
    <>
      <TopBar />
      <DestinationPanel />
      <JourneyBar />
      <DestDock />
    </>
  );
}

function TopBar() {
  const activeDest = useNavStore((s) => s.activeDest);
  const journeyActive = useNavStore((s) => s.journeyActive);
  const soundOn = useNavStore((s) => s.soundOn);
  const toggleSound = useNavStore((s) => s.toggleSound);
  const reducedMotion = useNavStore((s) => s.reducedMotion);
  const setReducedMotion = useNavStore((s) => s.setReducedMotion);

  const dest = DESTINATIONS.find((d) => d.id === activeDest);
  const location = dest
    ? dest.name
    : journeyActive
      ? "Guided journey"
      : "Free exploration";

  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-3 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <img
          src={logoAsset.url}
          alt="Mohamed Sayed logo"
          className="h-10 w-10 shrink-0 object-contain"
        />
        <div className="hidden sm:block">
          <p className="text-sm font-semibold leading-tight">Mohamed Sayed</p>
          <p className="tech-label leading-tight">Software Engineer</p>
        </div>
      </div>

      <div className="glass-panel hidden items-center gap-2 rounded-full px-4 py-1.5 md:flex">
        <span className="tech-label">Now viewing</span>
        <span className="text-xs font-medium">{location}</span>
      </div>

      <div className="flex items-center gap-2">
        <a
          className="btn-glass inline-flex items-center gap-2 px-3 py-2 text-xs sm:px-4 sm:text-sm"
          href={CV_DOWNLOAD.url}
          download={CV_DOWNLOAD.filename}
          aria-label="Download CV"
        >
          <Download size={14} />
          <span>Download CV</span>
        </a>
        <button
          className="icon-btn"
          data-active={soundOn}
          aria-label={soundOn ? "Mute ambience" : "Enable ambience"}
          title={soundOn ? "Mute ambience" : "Enable ambience (off by default)"}
          onClick={() => {
            toggleSound();
            if (soundOn) audio.disable();
            else void audio.enable();
          }}
        >
          {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <button
          className="icon-btn"
          data-active={reducedMotion}
          aria-label={reducedMotion ? "Enable motion" : "Reduce motion"}
          title={reducedMotion ? "Motion reduced — click to enable motion" : "Motion enabled — click to reduce motion"}
          onClick={() => setReducedMotion(!reducedMotion)}
        >
          <Accessibility size={16} />
        </button>
      </div>
    </header>
  );
}

function DestDock() {
  const activeDest = useNavStore((s) => s.activeDest);
  const journeyActive = useNavStore((s) => s.journeyActive);
  const selectDest = useNavStore((s) => s.selectDest);
  const closeDest = useNavStore((s) => s.closeDest);
  const startJourney = useNavStore((s) => s.startJourney);

  return (
    <nav
      aria-label="Destinations"
      className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 pb-4 sm:pb-5"
    >
      {!journeyActive && (
        <button className="btn-glass px-4 py-2 text-[0.7rem] uppercase tracking-widest" onClick={startJourney}>
          Explore my journey
        </button>
      )}
      <div className="glass-panel no-scrollbar flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5">
        {activeDest && (
          <button
            className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            onClick={closeDest}
          >
            <Home size={13} />
            Island
          </button>
        )}
        {DESTINATIONS.map((d) => (
          <button
            key={d.id}
            className={
              "flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors " +
              (activeDest === d.id
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground")
            }
            onClick={() => selectDest(d.id)}
            aria-current={activeDest === d.id ? "true" : undefined}
          >
            <span className="font-mono text-[0.6rem] opacity-70">
              {String(d.index + 1).padStart(2, "0")}
            </span>
            {SHORT[d.id]}
          </button>
        ))}
      </div>
    </nav>
  );
}

function JourneyBar() {
  const journeyActive = useNavStore((s) => s.journeyActive);
  const activeDest = useNavStore((s) => s.activeDest);
  const nextJourney = useNavStore((s) => s.nextJourney);
  const exitJourney = useNavStore((s) => s.exitJourney);

  if (!journeyActive || !activeDest) return null;
  const { current, total } = journeyProgress(activeDest);
  const dest = DESTINATIONS.find((d) => d.id === activeDest);

  return (
    <div className="absolute inset-x-0 bottom-[5.5rem] z-20 flex justify-center px-3 sm:bottom-24">
      <div className="glass-panel flex items-center gap-2 rounded-full py-1.5 pl-4 pr-1.5 sm:gap-3">
        <span className="tech-label whitespace-nowrap">
          Journey {current}/{total}
        </span>
        <span className="hidden text-xs font-medium sm:inline">{dest?.name}</span>
        <button
          className="btn-glow px-4 py-1.5 text-[0.68rem]"
          onClick={nextJourney}
        >
          Next destination
        </button>
        <button
          className="icon-btn h-8 w-8"
          aria-label="Exit guided journey"
          title="Exit journey — explore freely"
          onClick={exitJourney}
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
