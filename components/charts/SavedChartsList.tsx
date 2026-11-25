// components/charts/SavedChartsList.tsx
"use client";

import { Trash } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { loadCharts, type SavedChart } from "@/lib/chart-storage";

interface SavedChartsListProps {
  selectedId: string | null;
  onSelect: (chart: SavedChart) => void;
  onDelete: (id: string) => void;
}

function Radio({ checked }: { checked: boolean }) {
  return (
    <div
      className={cn(
        "relative size-4 shrink-0 rounded-full border border-transparent",
        checked ? "bg-primary" : "bg-[rgba(229,229,229,0.9)]",
      )}
    >
      {checked && (
        <div className="absolute left-[3px] top-[3px] size-2 rounded-full bg-sidebar" />
      )}
    </div>
  );
}

export default function SavedChartsList({
  selectedId,
  onSelect,
  onDelete,
}: SavedChartsListProps) {
  const charts = loadCharts();

  function formatTimestamp(iso: string): string {
    const date = new Date(iso);
    const time = date.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
    const day = date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    return `${time} · ${day}`;
  }

  if (charts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center pt-16 text-center">
        <svg
          className="h-8 w-8 mb-3 text-muted-foreground"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h3 className="text-sm font-semibold text-foreground">
          No saved charts yet
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Save a chart to view it here later.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2">
      {charts.map((chart) => {
        const checked = selectedId === chart.id;
        return (
          <div
            key={chart.id}
            className={cn(
              "group flex w-full max-w-[350px] cursor-pointer flex-col items-center justify-self-start rounded-2xl border outline-none focus-visible:ring-1 focus-visible:ring-ring/50",
              checked
                ? "border-border bg-[rgba(229,229,229,0.3)]"
                : "border-border bg-popover hover:bg-[rgba(229,229,229,0.3)]",
            )}
            role="radio"
            aria-checked={checked}
            tabIndex={0}
            onClick={() => onSelect(chart)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(chart);
              }
            }}
          >
            <div className="flex w-full items-start gap-3 p-4">
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                <div className="flex w-full min-w-0 items-center gap-2">
                  <p className="truncate text-sm font-medium leading-5 text-foreground">
                    {chart.name}
                  </p>
                </div>
                <div className="flex w-full min-w-0 flex-col items-start">
                  <p className="truncate text-sm font-normal leading-[21px] text-muted-foreground">
                    {formatTimestamp(chart.createdAt)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={`Delete ${chart.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(chart.id);
                }}
                className="mt-px shrink-0 rounded-full p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
              >
                <Trash size={14} aria-hidden="true" />
              </button>
              <div className="mt-px shrink-0">
                <Radio checked={checked} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
