import { forwardRef } from "react";
import { Award, Camera, Music } from "lucide-react";
import type { CardData, HighlightCategory } from "../types";

export const CARD_DIMENSIONS = {
  story: { width: 540, height: 960 },
  square: { width: 540, height: 540 },
} as const;

interface WrappedCardProps {
  data: CardData;
}

function CategoryGlyph({
  category,
  className,
}: {
  category: HighlightCategory;
  className: string;
}) {
  if (category === "song") {
    return <Music className={className} strokeWidth={1.75} aria-hidden="true" />;
  }
  if (category === "achievement") {
    return <Award className={className} strokeWidth={1.75} aria-hidden="true" />;
  }
  return <Camera className={className} strokeWidth={1.75} aria-hidden="true" />;
}

const DEFAULT_EMPTY_TITLES = [
  "A moment that stayed with you",
  "The song you played on repeat",
  "Something you built or finished",
  "A late-night campus memory",
  "Your closing-credits soundtrack",
];

const DEFAULT_EMPTY_DETAILS = [
  "Add a headline in the editor",
  "Include the artist or listening note",
  "Optional 1-line note or context",
  "Drag or use arrows to reorder",
  "Keep it short and memorable",
];

export const WrappedCard = forwardRef<HTMLDivElement, WrappedCardProps>(
  function WrappedCard({ data }, ref) {
    const isStory = data.aspectRatio === "story";
    const dims = CARD_DIMENSIONS[data.aspectRatio];

    const displayName = data.name.trim() || "Your Name";
    const isNameEmpty = !data.name.trim();
    const displaySemester = data.semester.trim() || "Fall Semester 2026";
    const displaySubtitle = data.subtitle.trim();
    const displayBadge = data.vibeBadge.trim();
    const displayTagline = data.vibeTagline.trim();
    const hasAnyHighlight = data.highlights.some((h) => h.title.trim().length > 0);
    const hasVibe = Boolean(displayBadge || displayTagline);

    const todayStamp = new Intl.DateTimeFormat("en-US", {
      month: "short",
      year: "numeric",
    }).format(new Date());

    if (data.theme === "campus-retro") {
      return (
        <div
          ref={ref}
          data-card-theme="campus-retro"
          className={`card-theme-campus-retro relative box-border flex flex-col justify-between overflow-hidden border-[3px] border-[#1c2621] text-[#1c2621] select-none ${
            isStory ? "h-[960px] w-[540px] p-0" : "h-[540px] w-[540px] p-0"
          }`}
        >
          {/* Sage Header Band */}
          <div
            className={`relative flex flex-col justify-between border-b-[2px] border-[#1c2621] bg-[#4c6657] text-[#f5f2e8] ${
              isStory ? "px-10 pt-9 pb-8" : "px-7 pt-5 pb-4"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="inline-flex items-center border border-[#f5f2e8]/60 bg-[#3a5043] px-2.5 py-1 font-mono text-[11px] font-medium tracking-[0.06em] uppercase text-[#f5f2e8]">
                {displaySemester}
              </div>
              <div className="flex items-center gap-1.5 pt-0.5" aria-hidden="true">
                <span className="h-3.5 w-3.5 border border-[#1c2621] bg-[#d69f4e]" />
                <span className="h-3.5 w-3.5 border border-[#1c2621] bg-[#c76d4d]" />
              </div>
            </div>

            <div className={isStory ? "mt-7" : "mt-3"}>
              <h2
                className={`font-serif leading-[1.04] font-semibold tracking-[-0.02em] break-words ${
                  isStory ? "text-[48px]" : "text-[31px]"
                } ${isNameEmpty ? "opacity-65 italic" : ""}`}
              >
                {displayName}
              </h2>
              {displaySubtitle ? (
                <p
                  className={`font-sans text-[#f1eee3]/90 break-words ${
                    isStory
                      ? "mt-2.5 text-[15px] leading-[1.45]"
                      : "mt-1 line-clamp-1 text-[12.5px] leading-[1.35]"
                  }`}
                >
                  {displaySubtitle}
                </p>
              ) : isNameEmpty ? (
                <p
                  className={`font-sans text-[#f1eee3]/60 ${
                    isStory ? "mt-2.5 text-[14px]" : "mt-1 text-[12px]"
                  }`}
                >
                  Your major, vibe, or year
                </p>
              ) : null}
            </div>
          </div>

          {/* 01-05 List */}
          <div
            className={`flex min-h-0 flex-1 flex-col justify-center ${
              isStory ? "gap-4 px-10 py-6" : "gap-2 px-7 py-3"
            }`}
          >
            {data.highlights.map((item, idx) => {
              const num = String(idx + 1).padStart(2, "0");
              const empty = !item.title.trim();
              const titleText = empty ? DEFAULT_EMPTY_TITLES[idx] : item.title.trim();
              const detailText = empty
                ? DEFAULT_EMPTY_DETAILS[idx]
                : item.detail.trim();

              return (
                <div
                  key={item.id}
                  className={`flex items-start gap-3.5 border-[1.5px] border-[#1c2621] bg-[#f8f6ef] ${
                    isStory ? "px-4 py-3.5" : "px-3 py-2"
                  }`}
                >
                  <div
                    className={`flex shrink-0 items-center justify-center border border-[#1c2621] font-mono font-medium tabular-nums ${
                      idx % 2 === 0
                        ? "bg-[#d69f4e] text-[#1c2621]"
                        : "bg-[#c76d4d] text-[#f8f6ef]"
                    } ${
                      isStory
                        ? "mt-0.5 h-8 w-8 text-[12px]"
                        : "mt-0.5 h-6 w-6 text-[10.5px]"
                    }`}
                  >
                    {num}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`font-sans font-semibold leading-[1.28] break-words ${
                          isStory
                            ? "line-clamp-2 text-[16px]"
                            : "line-clamp-1 text-[13.5px]"
                        } ${empty ? "text-[#1c2621]/40 italic" : "text-[#1c2621]"}`}
                      >
                        {titleText}
                      </p>
                      <CategoryGlyph
                        category={item.category}
                        className={`shrink-0 text-[#4c6657] ${
                          isStory ? "mt-0.5 h-4 w-4" : "mt-0.5 h-3.5 w-3.5"
                        }`}
                      />
                    </div>
                    {detailText ? (
                      <p
                        className={`font-sans leading-[1.35] break-words ${
                          isStory
                            ? "mt-1 line-clamp-2 text-[13px]"
                            : "mt-0.5 line-clamp-1 text-[11.5px]"
                        } ${empty ? "text-[#1c2621]/30" : "text-[#46524b]"}`}
                      >
                        {detailText}
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div
            className={`border-t-[2px] border-[#1c2621] bg-[#e7e3d4] ${
              isStory ? "px-10 pt-5 pb-8" : "px-7 pt-3 pb-4"
            }`}
          >
            {hasVibe ? (
              <div className={isStory ? "mb-4" : "mb-2"}>
                {displayBadge ? (
                  <span
                    className={`inline-block border border-[#1c2621] bg-[#1c2621] px-2.5 py-0.5 font-mono font-medium text-[#f5f2e8] ${
                      isStory ? "text-[11px] tracking-[0.04em]" : "text-[10px] tracking-[0.03em]"
                    }`}
                  >
                    {displayBadge}
                  </span>
                ) : null}
                {displayTagline ? (
                  <p
                    className={`font-serif leading-[1.38] text-[#1c2621] italic break-words ${
                      isStory
                        ? "mt-2 line-clamp-2 text-[15px]"
                        : "mt-1 line-clamp-1 text-[12px]"
                    }`}
                  >
                    “{displayTagline}”
                  </p>
                ) : null}
              </div>
            ) : (
              <p
                className={`font-serif italic text-[#46524b]/75 ${
                  isStory ? "mb-4 text-[14px]" : "mb-2 text-[11.5px]"
                }`}
              >
                {hasAnyHighlight
                  ? "Generate a vibe or type your closing line"
                  : "Top 5 highlights, framed for the archive"}
              </p>
            )}

            <div className="flex items-center justify-between border-t border-[#1c2621]/20 pt-2.5 font-mono text-[10px] tracking-[0.12em] text-[#46524b] uppercase tabular-nums">
              <span>SEMESTER RECAP</span>
              <span>{todayStamp}</span>
            </div>
          </div>
        </div>
      );
    }

    if (data.theme === "midnight-glow") {
      return (
        <div
          ref={ref}
          data-card-theme="midnight-glow"
          className={`card-theme-midnight-glow relative box-border flex flex-col justify-between overflow-hidden text-[#f6f7fa] select-none ${
            isStory
              ? "h-[960px] w-[540px] px-10 pt-11 pb-9"
              : "h-[540px] w-[540px] px-8 pt-6 pb-5"
          }`}
        >
          {/* Subtle top luminous hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />

          {/* Header */}
          <div
            className={`relative border-b border-white/12 ${
              isStory ? "pb-7" : "pb-3.5"
            }`}
          >
            <div className="flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.12em] text-white/60 uppercase tabular-nums">
              <span className="truncate">{displaySemester}</span>
              <span className="shrink-0">Top 05</span>
            </div>

            <h2
              className={`font-sans leading-[1.03] font-semibold tracking-[-0.03em] break-words ${
                isStory ? "mt-5 text-[52px]" : "mt-2 text-[32px]"
              } ${isNameEmpty ? "text-white/45" : "text-white"}`}
            >
              {displayName}
            </h2>

            {displaySubtitle ? (
              <p
                className={`font-sans tracking-[0.01em] text-white/68 break-words ${
                  isStory
                    ? "mt-3 text-[15px] leading-[1.45]"
                    : "mt-1 line-clamp-1 text-[12.5px] leading-[1.35]"
                }`}
              >
                {displaySubtitle}
              </p>
            ) : isNameEmpty ? (
              <p
                className={`font-sans text-white/38 ${
                  isStory ? "mt-3 text-[14.5px]" : "mt-1 text-[12px]"
                }`}
              >
                Your major, vibe, or year
              </p>
            ) : null}
          </div>

          {/* 01-05 List */}
          <div
            className={`flex min-h-0 flex-1 flex-col justify-center ${
              isStory ? "gap-0 py-4" : "gap-0 py-1.5"
            }`}
          >
            {data.highlights.map((item, idx) => {
              const num = String(idx + 1).padStart(2, "0");
              const empty = !item.title.trim();
              const titleText = empty ? DEFAULT_EMPTY_TITLES[idx] : item.title.trim();
              const detailText = empty
                ? DEFAULT_EMPTY_DETAILS[idx]
                : item.detail.trim();

              return (
                <div
                  key={item.id}
                  className={`flex items-start gap-4 border-b border-white/10 last:border-b-0 ${
                    isStory ? "py-[21px]" : "py-[10px]"
                  }`}
                >
                  <span
                    className={`shrink-0 font-mono text-white/42 tabular-nums ${
                      isStory ? "pt-0.5 text-[13px]" : "pt-0.5 text-[11px]"
                    }`}
                  >
                    {num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p
                        className={`font-sans font-medium tracking-[0.005em] leading-[1.3] break-words ${
                          isStory
                            ? "line-clamp-2 text-[17.5px]"
                            : "line-clamp-1 text-[14px]"
                        } ${empty ? "text-white/34 italic" : "text-[#f6f7fa]"}`}
                      >
                        {titleText}
                      </p>
                      <CategoryGlyph
                        category={item.category}
                        className={`shrink-0 text-white/55 ${
                          isStory ? "mt-1 h-4 w-4" : "mt-0.5 h-3.5 w-3.5"
                        }`}
                      />
                    </div>
                    {detailText ? (
                      <p
                        className={`font-sans leading-[1.4] tracking-[0.01em] break-words ${
                          isStory
                            ? "mt-1.5 line-clamp-2 text-[13.5px]"
                            : "mt-0.5 line-clamp-1 text-[11.5px]"
                        } ${empty ? "text-white/24" : "text-white/58"}`}
                      >
                        {detailText}
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div
            className={`border-t border-white/12 ${isStory ? "pt-6" : "pt-3"}`}
          >
            {hasVibe ? (
              <div className={isStory ? "mb-5" : "mb-2.5"}>
                {displayBadge ? (
                  <p
                    className={`font-sans font-semibold tracking-[0.02em] text-[#e7e9f5] ${
                      isStory ? "text-[14px]" : "text-[11.5px]"
                    }`}
                  >
                    {displayBadge}
                  </p>
                ) : null}
                {displayTagline ? (
                  <p
                    className={`font-serif italic leading-[1.4] text-white/76 break-words ${
                      isStory
                        ? "mt-1.5 line-clamp-2 text-[15.5px]"
                        : "mt-0.5 line-clamp-1 text-[12px]"
                    }`}
                  >
                    {displayTagline}
                  </p>
                ) : null}
              </div>
            ) : (
              <p
                className={`font-serif italic text-white/40 ${
                  isStory ? "mb-5 text-[14.5px]" : "mb-2.5 text-[12px]"
                }`}
              >
                {hasAnyHighlight
                  ? "Add a persona badge and closing line"
                  : "After-hours memories, songs, and wins"}
              </p>
            )}

            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase tabular-nums">
              <span>SEMESTER RECAP</span>
              <span>{todayStamp}</span>
            </div>
          </div>
        </div>
      );
    }

    if (data.theme === "gradient-aura") {
      return (
        <div
          ref={ref}
          data-card-theme="gradient-aura"
          className={`card-theme-gradient-aura relative box-border flex flex-col justify-between overflow-hidden text-[#231f2e] select-none ${
            isStory
              ? "h-[960px] w-[540px] px-9 pt-10 pb-8"
              : "h-[540px] w-[540px] px-7 pt-6 pb-5"
          }`}
        >
          {/* Header */}
          <div className={isStory ? "pb-6" : "pb-3"}>
            <div className="flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.1em] text-[#453e56]/75 uppercase tabular-nums">
              <span className="truncate">{displaySemester}</span>
              <span className="shrink-0">Edition 05</span>
            </div>

            <h2
              className={`font-sans leading-[1.03] font-bold tracking-[-0.03em] break-words ${
                isStory ? "mt-4 text-[50px]" : "mt-1.5 text-[31px]"
              } ${isNameEmpty ? "text-[#231f2e]/42" : "text-[#231f2e]"}`}
            >
              {displayName}
            </h2>

            {displaySubtitle ? (
              <p
                className={`font-sans text-[#453e56] break-words ${
                  isStory
                    ? "mt-2.5 text-[15px] leading-[1.45]"
                    : "mt-1 line-clamp-1 text-[12.5px] leading-[1.35]"
                }`}
              >
                {displaySubtitle}
              </p>
            ) : isNameEmpty ? (
              <p
                className={`font-sans text-[#453e56]/55 ${
                  isStory ? "mt-2.5 text-[14.5px]" : "mt-1 text-[12px]"
                }`}
              >
                Your major, vibe, or year
              </p>
            ) : null}
          </div>

          {/* Frosted Glass Rows */}
          <div
            className={`flex min-h-0 flex-1 flex-col justify-center ${
              isStory ? "gap-3.5" : "gap-2"
            }`}
          >
            {data.highlights.map((item, idx) => {
              const num = String(idx + 1).padStart(2, "0");
              const empty = !item.title.trim();
              const titleText = empty ? DEFAULT_EMPTY_TITLES[idx] : item.title.trim();
              const detailText = empty
                ? DEFAULT_EMPTY_DETAILS[idx]
                : item.detail.trim();

              return (
                <div
                  key={item.id}
                  className={`flex items-start gap-3.5 rounded-2xl border border-white/85 bg-white/60 backdrop-blur-md ${
                    isStory ? "px-4.5 py-4" : "px-3.5 py-2"
                  }`}
                >
                  <span
                    className={`shrink-0 font-mono font-medium text-[#524966]/75 tabular-nums ${
                      isStory ? "pt-0.5 text-[12.5px]" : "pt-0.5 text-[10.5px]"
                    }`}
                  >
                    {num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2.5">
                      <p
                        className={`font-sans font-semibold leading-[1.28] break-words ${
                          isStory
                            ? "line-clamp-2 text-[16.5px]"
                            : "line-clamp-1 text-[13.5px]"
                        } ${empty ? "text-[#231f2e]/38 italic" : "text-[#231f2e]"}`}
                      >
                        {titleText}
                      </p>
                      <CategoryGlyph
                        category={item.category}
                        className={`shrink-0 text-[#4c4263]/75 ${
                          isStory ? "mt-0.5 h-4 w-4" : "mt-0.5 h-3.5 w-3.5"
                        }`}
                      />
                    </div>
                    {detailText ? (
                      <p
                        className={`font-sans leading-[1.38] break-words ${
                          isStory
                            ? "mt-1 line-clamp-2 text-[13px]"
                            : "mt-0.5 line-clamp-1 text-[11.5px]"
                        } ${empty ? "text-[#453e56]/40" : "text-[#453e56]/90"}`}
                      >
                        {detailText}
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className={isStory ? "pt-6" : "pt-3"}>
            {hasVibe ? (
              <div
                className={`rounded-2xl border border-white/80 bg-white/50 backdrop-blur-md ${
                  isStory ? "mb-4 px-5 py-4" : "mb-2 px-3.5 py-2"
                }`}
              >
                {displayBadge ? (
                  <p
                    className={`font-mono font-medium tracking-[0.04em] text-[#3a314e] uppercase ${
                      isStory ? "text-[11px]" : "text-[9.5px]"
                    }`}
                  >
                    {displayBadge}
                  </p>
                ) : null}
                {displayTagline ? (
                  <p
                    className={`font-serif italic leading-[1.38] text-[#231f2e] break-words ${
                      isStory
                        ? "mt-1.5 line-clamp-2 text-[15.5px]"
                        : "mt-0.5 line-clamp-1 text-[12px]"
                    }`}
                  >
                    {displayTagline}
                  </p>
                ) : null}
              </div>
            ) : (
              <p
                className={`font-serif italic text-[#453e56]/70 ${
                  isStory ? "mb-4 px-1 text-[14.5px]" : "mb-2 px-1 text-[11.5px]"
                }`}
              >
                {hasAnyHighlight
                  ? "Generate a vibe to close out the card"
                  : "Soft notes from a full semester"}
              </p>
            )}

            <div className="flex items-center justify-between px-1 font-mono text-[10px] tracking-[0.14em] text-[#453e56]/70 uppercase tabular-nums">
              <span>SEMESTER RECAP</span>
              <span>{todayStamp}</span>
            </div>
          </div>
        </div>
      );
    }

    // Default Theme: Editorial Paper
    return (
      <div
        ref={ref}
        data-card-theme="editorial-paper"
        className={`card-theme-editorial-paper relative box-border flex flex-col justify-between overflow-hidden text-[#181614] select-none ${
          isStory
            ? "h-[960px] w-[540px] px-11 pt-11 pb-9"
            : "h-[540px] w-[540px] px-8 pt-6 pb-5"
        }`}
        style={{ width: dims.width, height: dims.height }}
      >
        {/* Subtle inset editorial border */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute border border-[#181614]/12 ${
            isStory ? "inset-4" : "inset-3"
          }`}
        />

        {/* Header */}
        <div
          className={`relative border-b border-[#181614]/20 ${
            isStory ? "pb-7" : "pb-3.5"
          }`}
        >
          <div className="flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.12em] text-[#5e574e] uppercase tabular-nums">
            <span className="truncate">{displaySemester}</span>
            <span className="shrink-0">No. 01—05</span>
          </div>

          <h2
            className={`font-serif leading-[1.03] font-semibold tracking-[-0.025em] break-words ${
              isStory ? "mt-5 text-[52px]" : "mt-2 text-[33px]"
            } ${isNameEmpty ? "text-[#181614]/38 italic" : "text-[#181614]"}`}
          >
            {displayName}
          </h2>

          {displaySubtitle ? (
            <p
              className={`font-serif italic text-[#5e574e] break-words ${
                isStory
                  ? "mt-2.5 text-[16.5px] leading-[1.4]"
                  : "mt-1 line-clamp-1 text-[13px] leading-[1.35]"
              }`}
            >
              {displaySubtitle}
            </p>
          ) : isNameEmpty ? (
            <p
              className={`font-serif italic text-[#5e574e]/55 ${
                isStory ? "mt-2.5 text-[15px]" : "mt-1 text-[12.5px]"
              }`}
            >
              Your major, vibe, or year
            </p>
          ) : null}
        </div>

        {/* 01-05 Index List */}
        <div
          className={`relative flex min-h-0 flex-1 flex-col justify-center ${
            isStory ? "py-3" : "py-1.5"
          }`}
        >
          {data.highlights.map((item, idx) => {
            const num = String(idx + 1).padStart(2, "0");
            const empty = !item.title.trim();
            const titleText = empty ? DEFAULT_EMPTY_TITLES[idx] : item.title.trim();
            const detailText = empty
              ? DEFAULT_EMPTY_DETAILS[idx]
              : item.detail.trim();

            return (
              <div
                key={item.id}
                className={`flex items-start gap-4 border-b border-[#181614]/11 last:border-b-0 ${
                  isStory ? "py-[21px]" : "py-[10px]"
                }`}
              >
                <span
                  className={`shrink-0 font-mono text-[#7a7267] tabular-nums ${
                    isStory ? "pt-1 text-[12.5px]" : "pt-0.5 text-[10.5px]"
                  }`}
                >
                  {num}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p
                      className={`font-serif font-semibold leading-[1.24] tracking-[-0.01em] break-words ${
                        isStory
                          ? "line-clamp-2 text-[19px]"
                          : "line-clamp-1 text-[14.5px]"
                      } ${empty ? "text-[#181614]/32 italic" : "text-[#181614]"}`}
                    >
                      {titleText}
                    </p>
                    <CategoryGlyph
                      category={item.category}
                      className={`shrink-0 text-[#5e574e] ${
                        isStory ? "mt-1 h-4 w-4" : "mt-0.5 h-3.5 w-3.5"
                      }`}
                    />
                  </div>
                  {detailText ? (
                    <p
                      className={`font-sans leading-[1.4] break-words ${
                        isStory
                          ? "mt-1.5 line-clamp-2 text-[13px]"
                          : "mt-0.5 line-clamp-1 text-[11.5px]"
                      } ${empty ? "text-[#7a7267]/50" : "text-[#5e574e]"}`}
                    >
                      {detailText}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div
          className={`relative border-t border-[#181614]/20 ${
            isStory ? "pt-6" : "pt-3"
          }`}
        >
          {hasVibe ? (
            <div className={isStory ? "mb-5" : "mb-2.5"}>
              {displayBadge ? (
                <p
                  className={`font-mono font-medium tracking-[0.08em] text-[#181614] uppercase ${
                    isStory ? "text-[11px]" : "text-[9.5px]"
                  }`}
                >
                  {displayBadge}
                </p>
              ) : null}
              {displayTagline ? (
                <p
                  className={`font-serif italic leading-[1.38] text-[#35302a] break-words ${
                    isStory
                      ? "mt-1.5 line-clamp-2 text-[16px]"
                      : "mt-0.5 line-clamp-1 text-[12px]"
                  }`}
                >
                  “{displayTagline}”
                </p>
              ) : null}
            </div>
          ) : (
            <p
              className={`font-serif italic text-[#5e574e]/60 ${
                isStory ? "mb-5 text-[14.5px]" : "mb-2.5 text-[12px]"
              }`}
            >
              {hasAnyHighlight
                ? "Generate a closing vibe or write your own"
                : "A quiet print record of the semester"}
            </p>
          )}

          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#6d655c] uppercase tabular-nums">
            <span>SEMESTER RECAP</span>
            <span>{todayStamp}</span>
          </div>
        </div>
      </div>
    );
  }
);
