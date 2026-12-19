import { useState } from "react";
import type { DragEvent } from "react";
import {
  Feather,
  Loader2,
  RectangleVertical,
  RotateCcw,
  Square,
  FileText,
} from "lucide-react";
import { MAX_LIMITS, THEME_OPTIONS } from "../constants";
import type {
  AspectRatio,
  CardData,
  HighlightItem,
  ThemeId,
} from "../types";
import { HighlightRowEditor } from "./HighlightRowEditor";

interface EditorPanelProps {
  data: CardData;
  isGeneratingVibe: boolean;
  vibeError: string | null;
  onUpdateField: <K extends keyof CardData>(field: K, value: CardData[K]) => void;
  onUpdateHighlight: (
    id: string,
    patch: Partial<Omit<HighlightItem, "id">>
  ) => void;
  onMoveHighlight: (fromIndex: number, toIndex: number) => void;
  onLoadExample: () => void;
  onReset: () => void;
  onGenerateVibe: () => void;
}

export function EditorPanel({
  data,
  isGeneratingVibe,
  vibeError,
  onUpdateField,
  onUpdateHighlight,
  onMoveHighlight,
  onLoadExample,
  onReset,
  onGenerateVibe,
}: EditorPanelProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const filledCount = data.highlights.filter(
    (h) => h.title.trim().length > 0
  ).length;

  const handleDragStart = (index: number, e: DragEvent<HTMLDivElement>) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
  };

  const handleDragOver = (index: number, e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (targetIndex: number, e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rawFrom = e.dataTransfer.getData("text/plain");
    const fromIndex = dragIndex !== null ? dragIndex : Number(rawFrom);
    if (!Number.isNaN(fromIndex) && fromIndex !== targetIndex) {
      onMoveHighlight(fromIndex, targetIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="space-y-9 pb-8">
      {/* Intro & Quick Actions */}
      <div className="flex flex-col gap-4 border-b border-[#e3e0d8] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-[28px] leading-[1.12] font-semibold tracking-[-0.02em] text-[#181715] sm:text-[32px] [text-wrap:balance]">
            Build your semester recap card
          </h1>
          <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-[#615c54]">
            Add five memories, songs, or wins. Your draft saves automatically in this browser.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onLoadExample}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#d6d2c9] bg-white px-3.5 py-2 text-xs font-medium text-[#181715] transition-colors hover:bg-[#f5f3ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715] whitespace-nowrap"
          >
            <FileText className="h-3.5 w-3.5 text-[#5e5a52]" aria-hidden="true" />
            <span>Load Example</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-transparent px-3 py-2 text-xs font-medium text-[#615c54] transition-colors hover:bg-[#ebe8e1] hover:text-[#181715] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Section 1: Card Header Details */}
      <section aria-labelledby="section-header-details">
        <div className="mb-4 flex items-baseline justify-between">
          <h2
            id="section-header-details"
            className="text-sm font-semibold text-[#181715]"
          >
            Card header
          </h2>
          <span className="font-mono text-[11px] text-[#787268]">
            Shown at the top of the card
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="card-name"
              className="mb-1.5 block text-xs font-medium text-[#4a463f]"
            >
              Name
            </label>
            <input
              id="card-name"
              type="text"
              value={data.name}
              maxLength={MAX_LIMITS.name}
              onChange={(e) => onUpdateField("name", e.target.value)}
              placeholder="Alex"
              className="w-full rounded-xl border border-[#dcd9d0] bg-white px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#a29c93] transition-colors focus:border-[#181715] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="card-semester"
              className="mb-1.5 block text-xs font-medium text-[#4a463f]"
            >
              Semester / term
            </label>
            <input
              id="card-semester"
              type="text"
              value={data.semester}
              maxLength={MAX_LIMITS.semester}
              onChange={(e) => onUpdateField("semester", e.target.value)}
              placeholder="Fall Semester 2026"
              className="w-full rounded-xl border border-[#dcd9d0] bg-white px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#a29c93] transition-colors focus:border-[#181715] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="card-subtitle"
                className="text-xs font-medium text-[#4a463f]"
              >
                Subtitle or major / vibe line
                <span className="ml-1.5 font-normal text-[#8b857b]">
                  Optional
                </span>
              </label>
              <span className="font-mono text-[11px] text-[#787268] tabular-nums">
                {data.subtitle.length} / {MAX_LIMITS.subtitle}
              </span>
            </div>
            <input
              id="card-subtitle"
              type="text"
              value={data.subtitle}
              maxLength={MAX_LIMITS.subtitle}
              onChange={(e) => onUpdateField("subtitle", e.target.value)}
              placeholder="Computer Science · Espresso & late-night builds"
              className="w-full rounded-xl border border-[#dcd9d0] bg-white px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#a29c93] transition-colors focus:border-[#181715] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Top 5 Highlights */}
      <section
        aria-labelledby="section-highlights"
        className="border-t border-[#e3e0d8] pt-8"
      >
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2
            id="section-highlights"
            className="text-sm font-semibold text-[#181715]"
          >
            Top 5 highlights
          </h2>
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#787268] tabular-nums">
            <span>{filledCount} / 5 filled</span>
            <span aria-hidden="true">·</span>
            <span>Drag or use arrows to reorder</span>
          </div>
        </div>

        <div className="space-y-3">
          {data.highlights.map((item, idx) => (
            <HighlightRowEditor
              key={item.id}
              item={item}
              index={idx}
              total={data.highlights.length}
              isDragging={dragIndex === idx}
              isDragOver={dragOverIndex === idx && dragIndex !== idx}
              onUpdate={onUpdateHighlight}
              onMove={onMoveHighlight}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onDragEnd={handleDragEnd}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Theme & Format */}
      <section
        aria-labelledby="section-style"
        className="border-t border-[#e3e0d8] pt-8"
      >
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="section-style" className="text-sm font-semibold text-[#181715]">
            Theme and format
          </h2>
        </div>

        {/* Theme Grid */}
        <div
          role="radiogroup"
          aria-label="Card theme"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          {THEME_OPTIONS.map((option) => {
            const active = data.theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onUpdateField("theme", option.id as ThemeId)}
                className={`flex items-center gap-3.5 rounded-xl border p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715] ${
                  active
                    ? "border-[#181715] bg-white ring-1 ring-[#181715]"
                    : "border-[#e3e0d8] bg-white hover:border-[#bfb9ad]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 flex-col justify-between overflow-hidden rounded-lg p-1.5"
                  style={{
                    background: option.swatchStyle.background,
                    border: `1px solid ${option.swatchStyle.border}`,
                  }}
                >
                  <span
                    className="block h-1 w-4 rounded-full opacity-80"
                    style={{ backgroundColor: option.swatchStyle.accent }}
                  />
                  <span
                    className="block h-1.5 w-6 rounded-full"
                    style={{ backgroundColor: option.swatchStyle.text }}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-[#181715]">
                    {option.name}
                  </span>
                  <span className="block truncate text-xs text-[#6f695f]">
                    {option.caption}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Aspect Ratio Segmented Control */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-medium text-[#4a463f]">
            Aspect ratio
          </span>
          <div
            role="radiogroup"
            aria-label="Card aspect ratio"
            className="inline-flex rounded-xl bg-[#ebe8e1] p-1"
          >
            {(
              [
                { id: "story", label: "Story 9:16", Icon: RectangleVertical },
                { id: "square", label: "Square 1:1", Icon: Square },
              ] as Array<{
                id: AspectRatio;
                label: string;
                Icon: typeof Square;
              }>
            ).map(({ id, label, Icon }) => {
              const active = data.aspectRatio === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onUpdateField("aspectRatio", id)}
                  className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#181715] sm:flex-none ${
                    active
                      ? "bg-white text-[#181715] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                      : "text-[#635e56] hover:text-[#181715]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Semester Vibe & Closing Line */}
      <section
        aria-labelledby="section-vibe"
        className="border-t border-[#e3e0d8] pt-8"
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="section-vibe" className="text-sm font-semibold text-[#181715]">
              Semester vibe
            </h2>
            <p className="mt-0.5 text-xs text-[#6f695f]">
              Write your own closing line or generate one from your five highlights.
            </p>
          </div>

          <button
            type="button"
            onClick={onGenerateVibe}
            disabled={isGeneratingVibe || filledCount === 0}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#181715] bg-white px-4 py-2 text-xs font-medium text-[#181715] transition-colors hover:bg-[#181715] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715] disabled:border-[#d6d2c9] disabled:text-[#9c968d] disabled:hover:bg-white disabled:hover:text-[#9c968d] whitespace-nowrap"
          >
            {isGeneratingVibe ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Generate Semester Vibe</span>
              </>
            )}
          </button>
        </div>

        {vibeError ? (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#d6b2ab] bg-[#fbf3f1] px-3.5 py-2.5 text-xs text-[#7d2f24]"
          >
            {vibeError}
          </div>
        ) : null}

        <div className="space-y-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="vibe-badge"
                className="text-xs font-medium text-[#4a463f]"
              >
                Persona badge
              </label>
              <span className="font-mono text-[11px] text-[#787268] tabular-nums">
                {data.vibeBadge.length} / {MAX_LIMITS.vibeBadge}
              </span>
            </div>
            <input
              id="vibe-badge"
              type="text"
              value={data.vibeBadge}
              maxLength={MAX_LIMITS.vibeBadge}
              onChange={(e) => onUpdateField("vibeBadge", e.target.value)}
              placeholder="Late-Night Builder"
              className="w-full rounded-xl border border-[#dcd9d0] bg-white px-3.5 py-2.5 text-sm text-[#181715] placeholder:text-[#a29c93] transition-colors focus:border-[#181715] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="vibe-tagline"
                className="text-xs font-medium text-[#4a463f]"
              >
                Closing tagline
              </label>
              <span className="font-mono text-[11px] text-[#787268] tabular-nums">
                {data.vibeTagline.length} / {MAX_LIMITS.vibeTagline}
              </span>
            </div>
            <textarea
              id="vibe-tagline"
              rows={2}
              value={data.vibeTagline}
              maxLength={MAX_LIMITS.vibeTagline}
              onChange={(e) => onUpdateField("vibeTagline", e.target.value)}
              placeholder="One short sentence capturing the energy of your semester."
              className="w-full resize-none rounded-xl border border-[#dcd9d0] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#181715] placeholder:text-[#a29c93] transition-colors focus:border-[#181715] focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
