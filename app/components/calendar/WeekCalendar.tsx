"use client";

import { useState } from "react";
import type { Slot, WeekRange } from "@/app/types";
import { CalendarHeader } from "./CalendarHeader";
import { TimeColumn } from "./TimeColumn";
import { DayColumn } from "./DayColumn";

type Props = {
  slots: Slot[];
  mode: "owner" | "booking";
  selectedSlotIds?: Set<string>;
  onSlotClick?: (slot: Slot) => void;
  onOwnerBlock?: (slot: Slot) => void;
};

function toDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getTodayStart(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function getDates(start: Date): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return toDateStr(d);
  });
}

export function WeekCalendar({ slots, mode, selectedSlotIds, onSlotClick, onOwnerBlock }: Props) {
  const [startDate, setStartDate] = useState<Date>(getTodayStart);

  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 6);

  const weekRange: WeekRange = { start: startDate, end: endDate };
  const dates = getDates(startDate);

  const slotsByDate = new Map<string, Slot[]>();
  for (const slot of slots) {
    const list = slotsByDate.get(slot.date) ?? [];
    list.push(slot);
    slotsByDate.set(slot.date, list);
  }

  const todayStart = getTodayStart();
  const maxStart = new Date(todayStart);
  maxStart.setDate(todayStart.getDate() + 7);
  const canGoNext = startDate < maxStart;

  const handlePrev = () => {
    const d = new Date(startDate);
    d.setDate(d.getDate() - 7);
    setStartDate(d);
  };

  const handleNext = () => {
    if (!canGoNext) return;
    const d = new Date(startDate);
    d.setDate(d.getDate() + 7);
    setStartDate(d);
  };

  return (
    <div className="flex flex-col border rounded-lg overflow-hidden bg-white shadow-sm">
      <CalendarHeader
        weekRange={weekRange}
        canGoPrev={true}
        canGoNext={canGoNext}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      <div className="overflow-auto">
        <div className="grid min-w-max" style={{ gridTemplateColumns: `4rem repeat(7, 1fr)` }}>
          <TimeColumn />
          {dates.map((date) => (
            <DayColumn
              key={date}
              date={date}
              slots={slotsByDate.get(date) ?? []}
              mode={mode}
              selectedSlotIds={selectedSlotIds}
              onSlotClick={onSlotClick}
              onOwnerBlock={onOwnerBlock}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
