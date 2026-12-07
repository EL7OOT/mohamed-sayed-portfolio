/**
 * Verified portfolio content. Every value here comes from the owner's brief
 * and latest supplied CV. Do not invent employment history, statistics,
 * testimonials, screenshots, repository URLs, or project outcomes.
 * Do not mention AI assistance. Do not add REN Studio or FleetCash.
 */
import cvAsset from "@/assets/downloads/Mohamed_Sayed_CV_Updated_Original_Design.pdf.asset.json";

import evoAdminDashboard from "@/assets/projects/evo-events-admin-dashboard.png.asset.json";
import evoDigitalTicket from "@/assets/projects/evo-events-digital-ticket-qr.png.asset.json";
import evoControlCenter from "@/assets/projects/evo-events-control-center.png.asset.json";
import evoStaffScanner from "@/assets/projects/evo-events-staff-scanner.png.asset.json";
import evoGuestList from "@/assets/projects/evo-events-guest-list-import.png.asset.json";
import evoLogo from "@/assets/projects/evo-events-app-icon.png.asset.json";

import la3eebHome from "@/assets/projects/la3eeb-home.png.asset.json";
import la3eebAdminDashboard from "@/assets/projects/la3eeb-admin-dashboard.png.asset.json";
import la3eebOwnerDashboard from "@/assets/projects/la3eeb-owner-dashboard.png.asset.json";
import la3eebOpenMatches from "@/assets/projects/la3eeb-open-matches.png.asset.json";
import la3eebLocationAnalysis from "@/assets/projects/la3eeb-location-analysis.png.asset.json";
import la3eebLogo from "@/assets/projects/la3eeb-main-logo.png.asset.json";

import habitAppPhoto from "@/assets/projects/habit-hero-app-photo.png.asset.json";
import habitList from "@/assets/projects/habit-hero-habit-list.png.asset.json";
import habitWeeklyTracking from "@/assets/projects/habit-hero-weekly-tracking.png.asset.json";
import habitMobileScreen from "@/assets/projects/habit-hero-mobile-screen.png.asset.json";
import habitLogo from "@/assets/projects/habit-hero-logo.png.asset.json";

export type DestinationId = "launch" | "about" | "projects" | "skills" | "contact";

export interface Destination {
  id: DestinationId;
  index: number;
  name: string;
  label: string;
  /** Portal position on the island, [x, y, z]. */
  portal: [number, number, number];
  /** Portal glow color (three.js hex string). */
  color: string;
}

export const DESTINATIONS: Destination[] = [
  {
    id: "launch",
    index: 0,
    name: "Launch Zone",
    label: "Start here",
    portal: [0, 0, 0],
    color: "#5ea0ff",
  },
  {
    id: "about",
    index: 1,
    name: "About Me",
    label: "Who I am",
    portal: [10.5, 0, 0],
    color: "#5ea0ff",
  },
  {
    id: "projects",
    index: 2,
    name: "Project Constellation",
    label: "Things I've built",
    portal: [3.24, 0, 9.98],
    color: "#9a7bff",
  },
  {
    id: "skills",
    index: 3,
    name: "Skills Galaxy",
    label: "My toolkit",
    portal: [-8.49, 0, 6.17],
    color: "#5ea0ff",
  },
  {
    id: "contact",
    index: 4,
    name: "Contact Portal",
    label: "Say hello",
    portal: [-8.49, 0, -6.17],
    color: "#9a7bff",
  },
];

export const CV_DOWNLOAD = {
  url: "/source-assets/Mohamed_Sayed_CV_Updated_Original_Design.pdf",
  filename: "Mohamed_Sayed_CV_Updated_Original_Design.pdf",
};

export const PROFILE = {
  name: "Mohamed Sayed",
  role: "Software Engineer",
  location: "Assiut, Egypt",
  intro:
    "I build web and mobile applications — interactive frontends with React and TypeScript, dependable backends with Laravel, Node.js and NestJS, and mobile experiences with Flutter.",
  email: "mohameddsayedd2003@gmail.com",
  github: "https://github.com/EL7OOT",
  linkedin: "https://www.linkedin.com/in/mohamed-sowaify/",
  whatsapp: {
    number: "+20 100 679 9838",
    url: "https://wa.me/201006799838",
  },
};

export const ABOUT = {
  paragraphs: [
    "I'm Mohamed Sayed, a software engineer based in Assiut, Egypt. I enjoy turning ideas into working software — from interactive frontends to the APIs and databases behind them.",
    "I studied at the Faculty of Computers and Information, Assiut University, and I keep sharpening my skills across web, backend and mobile development.",
    "I'm focused on software engineering opportunities where I can build reliable, well-crafted products with a team.",
  ],
  education: "Faculty of Computers and Information, Assiut University",
};

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  notes: string[];
  stack: string[];
  logo: { src: string; alt: string };
  images: ProjectImage[];
  status?: string;
  link?: { url: string; label: string };
}

export const PROJECTS: Project[] = [
  {
    id: "evo-events",
    title: "Evo Events",
    tagline: "Event management & ticketing platform",
    description:
      "An event management and ticketing platform for event administration, guest ticketing, and gate check-in. It includes role-based Admin, Staff, and Supervisor workspaces, event lifecycle and capacity management, guest records, QR ticket generation and validation, attendance scanning, real-time operational views, reporting and CSV/XLSX/PDF workflows, audit history, and security controls.",
    notes: ["QR ticket generation and validation"],
    stack: [
      "React 19",
      "TypeScript",
      "TanStack Start",
      "TanStack Router",
      "Vite",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Nitro",
      "Vitest",
    ],
    logo: { src: evoLogo.url, alt: "Evo Events logo" },
    images: [
      { src: evoAdminDashboard.url, alt: "Evo Events admin dashboard", width: 1902, height: 863 },
      { src: evoDigitalTicket.url, alt: "Evo Events digital ticket with QR code", width: 1902, height: 856 },
      { src: evoControlCenter.url, alt: "Evo Events control center", width: 1902, height: 855 },
      { src: evoStaffScanner.url, alt: "Evo Events staff scanner", width: 1901, height: 862 },
      { src: evoGuestList.url, alt: "Evo Events guest list and import", width: 1902, height: 865 },
    ],
    link: { url: "https://evoevents.bond", label: "Visit project" },
  },
  {
    id: "la3eeb",
    title: "La3eeb",
    tagline: "Sports venue & matchmaking platform — graduation project",
    description:
      "A sports platform connecting players, sports venues, bookings, open matches, and teams. It includes venue discovery and filtering, venue details and availability, booking flows, match participation, team management, and personalized recommendations, with location-based venue mapping using Leaflet and OpenStreetMap.",
    notes: ["Developed as a graduation project"],
    stack: [
      "React 19",
      "TypeScript",
      "TanStack Start",
      "TanStack Router",
      "Vite",
      "Tailwind CSS",
      "Supabase",
      "PostgreSQL",
      "Leaflet",
      "OpenStreetMap",
      "Recharts",
      "Vitest",
    ],
    logo: { src: la3eebLogo.url, alt: "LA3EEB logo" },
    images: [
      { src: la3eebHome.url, alt: "LA3EEB home page", width: 1897, height: 862 },
      { src: la3eebAdminDashboard.url, alt: "LA3EEB admin dashboard", width: 1887, height: 870 },
      { src: la3eebOwnerDashboard.url, alt: "LA3EEB owner dashboard", width: 1268, height: 614 },
      { src: la3eebOpenMatches.url, alt: "LA3EEB open matches", width: 1302, height: 628 },
      { src: la3eebLocationAnalysis.url, alt: "LA3EEB location analysis", width: 1341, height: 606 },
    ],
    status: "Not deployed yet",
  },
  {
    id: "habit-hero",
    title: "Habit Hero",
    tagline: "Habit tracking mobile app",
    description:
      "A cross-platform habit-tracking app that helps users build consistency through daily habit management and progress visualization. It includes habit creation, editing and deletion, emoji-based identification, weekly progress charts, and optional reminders. The app is structured into Presentation, Domain, and Data layers, using BLoC for state management and Hive for local storage.",
    notes: ["Presentation, Domain, and Data layers"],
    stack: ["Flutter", "BLoC", "Hive", "Clean Architecture"],
    logo: { src: habitLogo.url, alt: "Habit Hero logo" },
    images: [
      { src: habitAppPhoto.url, alt: "Habit Hero app photo", width: 634, height: 1280 },
      { src: habitList.url, alt: "Habit Hero habit list", width: 645, height: 1280 },
      { src: habitWeeklyTracking.url, alt: "Habit Hero weekly tracking", width: 641, height: 1280 },
      { src: habitMobileScreen.url, alt: "Habit Hero mobile screen", width: 634, height: 1280 },
    ],
  },
];

export interface SkillCategory {
  name: string;
  items: string[];
}

export const SKILLS: SkillCategory[] = [
  { name: "Frontend", items: ["React", "TypeScript", "JavaScript"] },
  { name: "Backend", items: ["Laravel", "Node.js", "NestJS"] },
  { name: "Mobile", items: ["Flutter", "Dart"] },
  { name: "Databases", items: ["SQL", "PostgreSQL"] },
  { name: "Tools & Platforms", items: ["Git", "GitHub", "Supabase", "Firebase"] },
];
