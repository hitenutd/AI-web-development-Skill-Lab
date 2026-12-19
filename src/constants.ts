import type { CardData, HighlightCategory, ThemeId } from "./types";

export const STORAGE_KEY = "semester-wrapped-draft-v1";

export const MAX_LIMITS = {
  name: 36,
  semester: 32,
  subtitle: 60,
  title: 56,
  detail: 72,
  vibeBadge: 32,
  vibeTagline: 110,
} as const;

export const CATEGORY_META: Record<
  HighlightCategory,
  {
    label: string;
    titlePlaceholder: string;
    detailPlaceholder: string;
  }
> = {
  memory: {
    label: "Memory",
    titlePlaceholder: "Late-night rooftop ramen",
    detailPlaceholder: "Optional 1-line note (e.g., after the final crit)",
  },
  song: {
    label: "Song",
    titlePlaceholder: "Track title on repeat",
    detailPlaceholder: "Artist name or listening moment",
  },
  achievement: {
    label: "Achievement",
    titlePlaceholder: "Shipped my capstone project",
    detailPlaceholder: "Optional context or milestone",
  },
};

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  caption: string;
  swatchStyle: {
    background: string;
    accent: string;
    border: string;
    text: string;
  };
}

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: "editorial-paper",
    name: "Editorial Paper",
    caption: "Warm print & crisp serif",
    swatchStyle: {
      background: "#FAF7F2",
      accent: "#1A1816",
      border: "rgba(26, 24, 22, 0.16)",
      text: "#1A1816",
    },
  },
  {
    id: "midnight-glow",
    name: "Midnight Glow",
    caption: "Deep charcoal & soft light",
    swatchStyle: {
      background: "radial-gradient(circle at 80% 15%, #303B56 0%, #0E1015 70%)",
      accent: "#E2E8F0",
      border: "rgba(255, 255, 255, 0.14)",
      text: "#F8FAFC",
    },
  },
  {
    id: "campus-retro",
    name: "Campus Retro",
    caption: "Muted sage & geometric ink",
    swatchStyle: {
      background: "#F1EEE3",
      accent: "#466052",
      border: "#1C2621",
      text: "#1C2621",
    },
  },
  {
    id: "gradient-aura",
    name: "Gradient Aura",
    caption: "Soft mesh & frosted glass",
    swatchStyle: {
      background:
        "linear-gradient(135deg, #E7E1F6 0%, #F7E5DC 52%, #DCEEE9 100%)",
      accent: "#262133",
      border: "rgba(38, 33, 51, 0.14)",
      text: "#262133",
    },
  },
];

export function createEmptyCardData(): CardData {
  return {
    name: "",
    semester: "Fall Semester 2026",
    subtitle: "",
    highlights: [
      { id: "slot-1", category: "memory", title: "", detail: "" },
      { id: "slot-2", category: "song", title: "", detail: "" },
      { id: "slot-3", category: "achievement", title: "", detail: "" },
      { id: "slot-4", category: "memory", title: "", detail: "" },
      { id: "slot-5", category: "song", title: "", detail: "" },
    ],
    theme: "editorial-paper",
    aspectRatio: "story",
    vibeBadge: "",
    vibeTagline: "",
  };
}

export const EXAMPLE_CARD_DATA: CardData = {
  name: "Maya",
  semester: "Fall Semester 2026",
  subtitle: "Architecture & Film · Junior Year",
  highlights: [
    {
      id: "ex-1",
      category: "achievement",
      title: "Presented timber pavilion studio model",
      detail: "Survived a 14-hour laser cutter queue with iced matcha",
    },
    {
      id: "ex-2",
      category: "song",
      title: "Midnight City — M83",
      detail: "Looping on every 2 a.m. walk back from the studio",
    },
    {
      id: "ex-3",
      category: "memory",
      title: "Rooftop projector night before finals",
      detail: "Twelve blankets, burnt popcorn, and Chungking Express",
    },
    {
      id: "ex-4",
      category: "achievement",
      title: "Hosted the campus analog photo zine launch",
      detail: "Sold out all 80 risograph copies in two evenings",
    },
    {
      id: "ex-5",
      category: "song",
      title: "Space Song — Beach House",
      detail: "Soundtrack to Sunday library windows in October rain",
    },
  ],
  theme: "editorial-paper",
  aspectRatio: "story",
  vibeBadge: "Late-Night Studio Curator",
  vibeTagline: "Built models after midnight, printed zines by dusk, and still made time for rooftop cinema.",
};

export function formatCardAsText(data: CardData): string {
  const headerName = data.name.trim() || "My";
  const semester = data.semester.trim() || "Semester Recap";
  const lines: string[] = [];

  lines.push(`${headerName}'s ${semester}`);
  if (data.subtitle.trim()) {
    lines.push(data.subtitle.trim());
  }
  lines.push("");

  data.highlights.forEach((item, index) => {
    const num = String(index + 1).padStart(2, "0");
    const cat = CATEGORY_META[item.category].label;
    const title = item.title.trim() || "(Untitled highlight)";
    const detail = item.detail.trim() ? ` — ${item.detail.trim()}` : "";
    lines.push(`${num}. [${cat}] ${title}${detail}`);
  });

  if (data.vibeBadge.trim() || data.vibeTagline.trim()) {
    lines.push("");
    if (data.vibeBadge.trim()) {
      lines.push(`Vibe: ${data.vibeBadge.trim()}`);
    }
    if (data.vibeTagline.trim()) {
      lines.push(data.vibeTagline.trim());
    }
  }

  lines.push("");
  lines.push("— SEMESTER RECAP");

  return lines.join("\n");
}
