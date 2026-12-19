export type HighlightCategory = "memory" | "song" | "achievement";

export type ThemeId =
  | "editorial-paper"
  | "midnight-glow"
  | "campus-retro"
  | "gradient-aura";

export type AspectRatio = "story" | "square";

export interface HighlightItem {
  id: string;
  category: HighlightCategory;
  title: string;
  detail: string;
}

export interface CardData {
  name: string;
  semester: string;
  subtitle: string;
  highlights: HighlightItem[];
  theme: ThemeId;
  aspectRatio: AspectRatio;
  vibeBadge: string;
  vibeTagline: string;
}
