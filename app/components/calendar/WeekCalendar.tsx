"use client";

import { useState } from "react";
import type { Slot, WeekRange } from "@/app/types";
import { CalendarHeader } from "./CalendarHeader";
import { TimeColumn } from "./TimeColumn";
import { DayColumn } from "./DayColumn";

type Props = {
  /** 表示する全スロット */
  slots: Slot[];
  mode: "owner" | "booking";
  selectedSlotIds?: Set<string>;
  onSlotClick?: (slot: Slot) => void;
  onOwnerBlock?: (slot: Slot) => void;
};

/** 日付文字列 "2026-04-13" を返す */
function toDateStr(date: Date): string {
  return date.toISOString().split("T")[0];
}

/** dateの週の月曜日を返す */
function getMondayOf(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0=日
  const diff = (day + 6) % 7; // 月曜日までの差分
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** 月曜日から7日分の日付文字列を返す */
function getWeekDates(monday: Date): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toDateStr(d);
  });
}

export function WeekCalendar({ slots, mode, selectedSlotIds, onSlotClick, onOwnerBlock }: Props) {
  const [monday, setMonday] = useState<Date>(() => getMondayOf(new Date()));

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const weekRange: WeekRange = { monday, sunday };
  const weekDates = getWeekDates(monday);

  // 日付をキーにスロットをグルーピング
  const slotsByDate = new Map<string, Slot[]>();
  for (const slot of slots) {
    const list = slotsByDate.get(slot.date) ?? [];
    list.push(slot);
    slotsByDate.set(slot.date, list);
  }

  const handlePrev = () => {
    const d = new Date(monday);
    d.setDate(d.getDate() - 7);
    setMonday(d);
  };

  const handleNext = () => {
    const d = new Date(monday);
    d.setDate(d.getDate() + 7);
    setMonday(d);
  };

  return (
    <div className="flex flex-col border rounded-lg overflow-hidden bg-white shadow-sm">
      <CalendarHeader
        weekRange={weekRange}
        onPrev={handlePrev}
        onNext={handleNext}
      />

      {/* カレンダーグリッド */}
      <div className="overflow-auto">
        <div className="grid min-w-max" style={{ gridTemplateColumns: `4rem repeat(7, 1fr)` }}>
          {/* 時間軸 */}
          <TimeColumn />

          {/* 7日分の列 */}
          {weekDates.map((date) => (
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
