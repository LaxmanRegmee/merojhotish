"use client";

import * as React from "react";
import { CalendarDots, CaretLeft, CaretRight } from "@phosphor-icons/react";

import { NEPALI_MONTHS, BS_MAX_YEAR } from "@/lib/bs-converter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface NepaliDatePickerProps {
  id?: string;
  year: number;
  month: number;
  day: number;
  maxDay?: number;
  onChange: (date: { year: number; month: number; day: number }) => void;
}

export function NepaliDatePicker({
  id,
  year,
  month,
  day,
  maxDay = 30,
  onChange,
}: NepaliDatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const monthNames = NEPALI_MONTHS;

  function updateDate(partial: Partial<NepaliDatePickerProps>) {
    onChange({ year, month, day, ...partial });
  }

  function changeMonth(direction: 1 | -1) {
    const nextMonth = month + direction;
    if (nextMonth < 1) {
      updateDate({ year: year - 1, month: 12, day: 1 });
      return;
    }
    if (nextMonth > 12) {
      updateDate({ year: year + 1, month: 1, day: 1 });
      return;
    }
    updateDate({ month: nextMonth, day: 1 });
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {/* Hidden inputs must live outside the portaled popover content so they
          stay inside the <form> and are included in the submitted FormData. */}
      <input type="hidden" name="bsYear" value={year} />
      <input type="hidden" name="bsMonth" value={month} />
      <input type="hidden" name="bsDay" value={day} />
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          className={cn(
            "ui-picker-trigger h-8 w-full justify-between rounded-lg px-2.5 text-left text-sm font-normal",
            !year && "text-muted-foreground",
          )}
        >
          <span className="truncate">
            {year && day ? `${year} ${monthNames[month - 1]} ${day}` : "Select a date"}
          </span>
          <CalendarDots className="size-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[212px] rounded-lg border border-border bg-popover p-2 shadow-md"
      >
        <div className="mb-2 flex h-8 items-center justify-between">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
            className="ui-picker-option flex size-7 items-center justify-center rounded-md"
          >
            <CaretLeft aria-hidden="true" className="size-4" />
          </button>

          <div className="flex items-center gap-1 text-sm font-normal">
            <Select
              value={String(month)}
              onValueChange={(value) =>
                updateDate({ month: Number(value), day: 1 })
              }
            >
              <SelectTrigger
                aria-label="B.S. month"
                className="h-8 rounded-lg border border-border px-2 text-sm"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {monthNames.map((monthName, index) => (
                  <SelectItem key={monthName} value={String(index + 1)}>
                    {monthName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={String(year)}
              onValueChange={(value) =>
                updateDate({ year: Number(value), day: 1 })
              }
            >
              <SelectTrigger
                aria-label="B.S. year"
                className="h-8 rounded-lg border border-border px-2 text-sm"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from(
                  { length: BS_MAX_YEAR - 2000 + 1 },
                  (_, index) => 2000 + index,
                ).map((yearOption) => (
                  <SelectItem key={yearOption} value={String(yearOption)}>
                    {yearOption}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <button
            type="button"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
            className="ui-picker-option flex size-7 items-center justify-center rounded-md"
          >
            <CaretRight aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 text-center text-xs text-muted-foreground">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((weekday) => (
            <span key={weekday} className="h-7 leading-7">
              {weekday}
            </span>
          ))}
        </div>

        <div
          className="grid grid-cols-7"
          role="grid"
          aria-label="B.S. day"
        >
          {Array.from({ length: maxDay }, (_, index) => index + 1).map(
            (dayNumber) => (
              <button
                key={dayNumber}
                type="button"
                role="gridcell"
                aria-selected={day === dayNumber}
                onClick={() => {
                  updateDate({ day: dayNumber });
                  setOpen(false);
                }}
                className={cn(
                  "ui-picker-option mx-auto flex items-center justify-center rounded-full text-sm min-h-[44px] min-w-[44px]",
                )}
                data-selected={day === dayNumber}
              >
                {dayNumber}
              </button>
            ),
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
