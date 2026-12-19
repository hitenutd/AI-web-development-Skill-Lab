import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { Check, Copy, Download, Loader2 } from "lucide-react";
import type { CardData } from "../types";
import { CARD_DIMENSIONS, WrappedCard } from "./WrappedCard";

interface PreviewPanelProps {
  data: CardData;
  cardRef: RefObject<HTMLDivElement | null>;
  isExporting: boolean;
  isCopied: boolean;
  onDownloadPng: () => void;
  onCopyText: () => void;
}

export function PreviewPanel({
  data,
  cardRef,
  isExporting,
  isCopied,
  onDownloadPng,
  onCopyText,
}: PreviewPanelProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.65);

  const dims = CARD_DIMENSIONS[data.aspectRatio];

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      const maxW = Math.max(240, rect.width - 16);
      const isDesktop = window.innerWidth >= 1024;
      const maxH = isDesktop
        ? Math.max(360, window.innerHeight - 190)
        : data.aspectRatio === "story"
          ? 600
          : 440;

      const scaleX = maxW / dims.width;
      const scaleY = maxH / dims.height;
      const nextScale = Math.min(scaleX, scaleY, 0.92);
      setScale(Math.max(0.35, Number(nextScale.toFixed(4))));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    window.addEventListener("resize", updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, [dims.width, dims.height, data.aspectRatio]);

  const scaledW = Math.round(dims.width * scale);
  const scaledH = Math.round(dims.height * scale);

  return (
    <section
      aria-label="Live card preview"
      className="flex flex-col items-center lg:sticky lg:top-6 lg:self-start"
    >
      {/* Scaled Card Stage */}
      <div
        ref={stageRef}
        className="flex w-full flex-col items-center justify-center rounded-2xl bg-[#eae7e0]/80 px-4 py-6 sm:px-8 sm:py-8"
      >
        <div
          className="relative overflow-hidden shadow-[0_24px_60px_-20px_rgba(24,22,20,0.28)] ring-1 ring-black/5 transition-[width,height] duration-150"
          style={{ width: scaledW, height: scaledH }}
        >
          <div
            style={{
              width: dims.width,
              height: dims.height,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            <WrappedCard ref={cardRef} data={data} />
          </div>
        </div>

        {/* Quiet Export Spec */}
        <div className="mt-4 flex items-center gap-2 font-mono text-[11px] text-[#635e56] tabular-nums">
          <span>
            {data.aspectRatio === "story" ? "Story 9:16" : "Square 1:1"}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {dims.width * 2} × {dims.height * 2}px PNG
          </span>
        </div>
      </div>

      {/* Export Action Strip */}
      <div className="mt-4 flex w-full flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onDownloadPng}
          disabled={isExporting}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#181715] px-5 py-2.5 text-sm font-medium text-[#faf9f7] transition-colors duration-150 hover:bg-[#2d2b27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715] disabled:opacity-60 whitespace-nowrap"
        >
          {isExporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Exporting PNG...</span>
            </>
          ) : (
            <>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PNG</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onCopyText}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#d6d2c9] bg-white px-5 py-2.5 text-sm font-medium text-[#181715] transition-colors duration-150 hover:bg-[#f7f5f1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#181715] whitespace-nowrap sm:min-w-[164px]"
        >
          {isCopied ? (
            <>
              <Check className="h-4 w-4 text-[#2e6b4f]" aria-hidden="true" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#5e5a52]" aria-hidden="true" />
              <span>Copy as Text</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
