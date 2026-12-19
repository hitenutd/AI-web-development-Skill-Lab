import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Check, Download } from "lucide-react";
import { EditorPanel } from "./components/EditorPanel";
import { PreviewPanel } from "./components/PreviewPanel";
import { CARD_DIMENSIONS } from "./components/WrappedCard";
import {
  EXAMPLE_CARD_DATA,
  STORAGE_KEY,
  createEmptyCardData,
  formatCardAsText,
} from "./constants";
import type { CardData, HighlightItem, ThemeId } from "./types";

const THEME_BG_COLORS: Record<ThemeId, string> = {
  "editorial-paper": "#faf7f2",
  "midnight-glow": "#0d0f14",
  "campus-retro": "#f1eee3",
  "gradient-aura": "#f4f0f8",
};

function loadInitialCardData(): CardData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyCardData();
    const parsed = JSON.parse(raw) as Partial<CardData>;
    const fallback = createEmptyCardData();

    const validThemes: ThemeId[] = [
      "editorial-paper",
      "midnight-glow",
      "campus-retro",
      "gradient-aura",
    ];

    const highlights = Array.isArray(parsed.highlights) && parsed.highlights.length === 5
      ? parsed.highlights.map((item, idx) => ({
          id: typeof item?.id === "string" ? item.id : `slot-${idx + 1}`,
          category:
            item?.category === "song" ||
            item?.category === "achievement" ||
            item?.category === "memory"
              ? item.category
              : "memory",
          title: typeof item?.title === "string" ? item.title : "",
          detail: typeof item?.detail === "string" ? item.detail : "",
        }))
      : fallback.highlights;

    return {
      name: typeof parsed.name === "string" ? parsed.name : fallback.name,
      semester:
        typeof parsed.semester === "string"
          ? parsed.semester
          : fallback.semester,
      subtitle:
        typeof parsed.subtitle === "string"
          ? parsed.subtitle
          : fallback.subtitle,
      highlights,
      theme:
        parsed.theme && validThemes.includes(parsed.theme)
          ? parsed.theme
          : fallback.theme,
      aspectRatio:
        parsed.aspectRatio === "square" || parsed.aspectRatio === "story"
          ? parsed.aspectRatio
          : fallback.aspectRatio,
      vibeBadge:
        typeof parsed.vibeBadge === "string" ? parsed.vibeBadge : "",
      vibeTagline:
        typeof parsed.vibeTagline === "string" ? parsed.vibeTagline : "",
    };
  } catch {
    return createEmptyCardData();
  }
}

export default function App() {
  const [data, setData] = useState<CardData>(loadInitialCardData);
  const [isExporting, setIsExporting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isGeneratingVibe, setIsGeneratingVibe] = useState(false);
  const [vibeError, setVibeError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    undoData?: CardData;
  } | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in private browsing modes.
    }
  }, [data]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string, undoData?: CardData) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, undoData });
    toastTimerRef.current = window.setTimeout(
      () => setToast(null),
      undoData ? 5000 : 2800
    );
  }, []);

  const updateField = useCallback(
    <K extends keyof CardData>(field: K, value: CardData[K]) => {
      setData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const updateHighlight = useCallback(
    (id: string, patch: Partial<Omit<HighlightItem, "id">>) => {
      setData((prev) => ({
        ...prev,
        highlights: prev.highlights.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }));
    },
    []
  );

  const moveHighlight = useCallback((fromIndex: number, toIndex: number) => {
    setData((prev) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.highlights.length ||
        toIndex >= prev.highlights.length
      ) {
        return prev;
      }
      const next = [...prev.highlights];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...prev, highlights: next };
    });
  }, []);

  const handleLoadExample = useCallback(() => {
    setVibeError(null);
    setData((prev) => ({
      ...EXAMPLE_CARD_DATA,
      theme: prev.theme,
      aspectRatio: prev.aspectRatio,
      highlights: EXAMPLE_CARD_DATA.highlights.map((h) => ({ ...h })),
    }));
    showToast("Example loaded");
  }, [showToast]);

  const handleReset = useCallback(() => {
    const previous = data;
    setVibeError(null);
    setData(createEmptyCardData());
    showToast("Draft cleared", previous);
  }, [data, showToast]);

  const handleGenerateVibe = useCallback(async () => {
    setVibeError(null);
    setIsGeneratingVibe(true);

    try {
      const response = await fetch("/api/generate-vibe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          semester: data.semester,
          subtitle: data.subtitle,
          highlights: data.highlights.map(({ category, title, detail }) => ({
            category,
            title,
            detail,
          })),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        badge?: string;
        tagline?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          payload.error || "Could not generate a semester vibe. Please try again."
        );
      }

      if (payload.badge && payload.tagline) {
        setData((prev) => ({
          ...prev,
          vibeBadge: payload.badge ?? prev.vibeBadge,
          vibeTagline: payload.tagline ?? prev.vibeTagline,
        }));
        showToast("Semester vibe generated");
      } else {
        throw new Error("Incomplete vibe returned. Please try again.");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong generating your vibe.";
      setVibeError(msg);
    } finally {
      setIsGeneratingVibe(false);
    }
  }, [data, showToast]);

  const handleDownloadPng = useCallback(async () => {
    const node = cardRef.current;
    if (!node || isExporting) return;

    setIsExporting(true);
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const dims = CARD_DIMENSIONS[data.aspectRatio];
      const dataUrl = await toPng(node, {
        width: dims.width,
        height: dims.height,
        pixelRatio: 2,
        backgroundColor: THEME_BG_COLORS[data.theme],
        style: {
          transform: "none",
          margin: "0",
        },
      });

      const slugName = (data.name.trim() || "semester")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const slugSem = (data.semester.trim() || "recap")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const link = document.createElement("a");
      link.download = `${slugName}-${slugSem}-${data.aspectRatio}.png`;
      link.href = dataUrl;
      link.click();

      showToast("PNG downloaded");
    } catch (err) {
      console.error("Failed to export PNG:", err);
      showToast("Export failed — please try again");
    } finally {
      setIsExporting(false);
    }
  }, [data, isExporting, showToast]);

  const handleCopyText = useCallback(async () => {
    const text = formatCardAsText(data);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setIsCopied(true);
    showToast("Copied!");
    if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  }, [data, showToast]);

  return (
    <div className="min-h-screen bg-[#f5f3ef] text-[#181715]">
      {/* Minimal Studio Top Bar */}
      <header className="border-b border-[#e3e0d8] bg-[#f5f3ef]">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-5 py-4 sm:px-8">
          <a
            href="#top"
            className="font-serif text-xl font-semibold tracking-[-0.02em] text-[#181715] whitespace-nowrap shrink-0"
          >
            Semester Wrapped
          </a>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={isExporting}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#d6d2c9] bg-white px-4 py-2 text-xs font-medium text-[#181715] transition-colors hover:bg-[#f0ede7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-[#5e5a52]" aria-hidden="true" />
            <span>Download PNG</span>
          </button>
        </div>
      </header>

      {/* Main Split-Screen Workspace */}
      <main
        id="top"
        className="mx-auto grid max-w-[1380px] grid-cols-1 gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14 lg:py-10"
      >
        <EditorPanel
          data={data}
          isGeneratingVibe={isGeneratingVibe}
          vibeError={vibeError}
          onUpdateField={updateField}
          onUpdateHighlight={updateHighlight}
          onMoveHighlight={moveHighlight}
          onLoadExample={handleLoadExample}
          onReset={handleReset}
          onGenerateVibe={handleGenerateVibe}
        />

        <PreviewPanel
          data={data}
          cardRef={cardRef}
          isExporting={isExporting}
          isCopied={isCopied}
          onDownloadPng={handleDownloadPng}
          onCopyText={handleCopyText}
        />
      </main>

      {/* Toast Notification */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl bg-[#181715] px-4 py-2.5 text-xs font-medium text-[#faf9f7] shadow-[0_12px_32px_rgba(0,0,0,0.22)]"
        >
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <Check className="h-3.5 w-3.5 text-[#a7d7bc]" aria-hidden="true" />
            {toast.message}
          </span>
          {toast.undoData ? (
            <button
              type="button"
              onClick={() => {
                if (toast.undoData) setData(toast.undoData);
                setToast(null);
              }}
              className="border-l border-white/20 pl-3 font-medium text-[#e5e0d5] underline underline-offset-2 transition-colors hover:text-white whitespace-nowrap"
            >
              Undo
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
