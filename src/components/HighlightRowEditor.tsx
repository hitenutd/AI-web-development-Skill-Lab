import {
  ArrowDown,
  ArrowUp,
  Award,
  Camera,
  GripVertical,
  Music,
} from "lucide-react";
import type { DragEvent } from "react";
import { CATEGORY_META, MAX_LIMITS } from "../constants";
import type { HighlightCategory, HighlightItem } from "../types";

interface HighlightRowEditorProps {
  item: HighlightItem;
  index: number;
  total: number;
  isDragging: boolean;
  isDragOver: boolean;
  onUpdate: (id: string, patch: Partial<Omit<HighlightItem, "id">>) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
  onDragStart: (index: number, e: DragEvent<HTMLDivElement>) => void;
  onDragOver: (index: number, e: DragEvent<HTMLDivElement>) => void;
  onDrop: (index: number, e: DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
}

const CATEGORIES: HighlightCategory[] = ["memory", "song", "achievement"];

function CategoryIcon({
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

export function HighlightRowEditor({
  item,
  index,
  total,
  isDragging,
  isDragOver,
  onUpdate,
  onMove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: HighlightRowEditorProps) {
  const num = String(index + 1).padStart(2, "0");
  const meta = CATEGORY_META[item.category];

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(index, e)}
      onDragOver={(e) => onDragOver(index, e)}
      onDrop={(e) => onDrop(index, e)}
      onDragEnd={onDragEnd}
      className={`group rounded-xl border bg-white p-4 transition-all duration-150 ${
        isDragOver
          ? "border-[#181715] ring-1 ring-[#181715]"
          : "border-[#e3e0d8]"
      } ${isDragging ? "opacity-45" : "opacity-100"}`}
    >
      {/* Row Header: Drag Handle, Index, Category Selector, Move Arrows */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            title="Drag to reorder"
            className="inline-flex h-8 w-6 cursor-grab items-center justify-center rounded-md text-[#9c968d] transition-colors hover:bg-[#f5f3ef] hover:text-[#181715] active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-mono text-xs font-medium text-[#635e56] tabular-nums">
            {num}
          </span>

          {/* Segmented Category Picker */}
          <div
            role="radiogroup"
            aria-label={`Category for highlight ${num}`}
            className="ml-1 inline-flex items-center rounded-lg bg-[#f3f1ec] p-0.5"
          >
            {CATEGORIES.map((cat) => {
              const active = item.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onUpdate(item.id, { category: cat })}
                  className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#181715] ${
                    active
                      ? "bg-white text-[#181715] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                      : "text-[#635e56] hover:text-[#181715]"
                  }`}
                >
                  <CategoryIcon category={cat} className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">{CATEGORY_META[cat].label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Up / Down Reorder Buttons */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onMove(index, index - 1)}
            disabled={index === 0}
            aria-label={`Move highlight ${num} up`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#635e56] transition-colors hover:bg-[#f3f1ec] hover:text-[#181715] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#181715] disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onMove(index, index + 1)}
            disabled={index === total - 1}
            aria-label={`Move highlight ${num} down`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#635e56] transition-colors hover:bg-[#f3f1ec] hover:text-[#181715] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#181715] disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="mt-3 space-y-2.5 pl-0 sm:pl-8">
        <div>
          <label htmlFor={`title-${item.id}`} className="sr-only">
            Highlight {num} title
          </label>
          <input
            id={`title-${item.id}`}
            type="text"
            value={item.title}
            maxLength={MAX_LIMITS.title}
            onChange={(e) => onUpdate(item.id, { title: e.target.value })}
            placeholder={meta.titlePlaceholder}
            className="w-full rounded-lg border border-[#e3e0d8] bg-[#faf9f7] px-3 py-2 text-sm font-medium text-[#181715] placeholder:font-normal placeholder:text-[#9c968d] transition-colors focus:border-[#181715] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor={`detail-${item.id}`} className="sr-only">
            Highlight {num} subtitle or note
          </label>
          <input
            id={`detail-${item.id}`}
            type="text"
            value={item.detail}
            maxLength={MAX_LIMITS.detail}
            onChange={(e) => onUpdate(item.id, { detail: e.target.value })}
            placeholder={meta.detailPlaceholder}
            className="w-full rounded-lg border border-[#e8e5de] bg-white px-3 py-1.5 text-[13px] text-[#45413b] placeholder:text-[#a8a299] transition-colors focus:border-[#181715] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
