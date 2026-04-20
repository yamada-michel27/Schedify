"use client";

import { useEffect, useState } from "react";
import type { Slot } from "@/app/types";
import { TimeSlot } from "./TimeSlot";

type Props = {
  date: string;
  slots: Slot[];
  mode: "owner" | "booking";
  selectedSlotIds?: Set<string>;
  onSlotClick?: (slot: Slot) => void;
  onOwnerBlock?: (slot: Slot) => void;
};

const DAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"];

function getDayLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const index = (date.getDay() + 6) % 7;
  return DAY_LABELS[index];
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function isToday(dateStr: string): boolean {
  const today = new Date();
  const target = new Date(dateStr);
  return (
    today.getFullYear() === target.getFullYear() &&
    today.getMonth() === target.getMonth() &&
    today.getDate() === target.getDate()
  );
}

function toLocalDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isPastSlot(dateStr: string, hour: number): boolean {
  const now = new Date();
  const todayStr = toLocalDateStr(now);
  if (dateStr < todayStr) return true;
  if (dateStr === todayStr && hour < now.getHours()) return true;
  return false;
}

// 各スロットの高さ (h-10 = 40px)
const SLOT_HEIGHT = 40;

function getCurrentTimeTopPx(now: Date): number {
  return now.getHours() * SLOT_HEIGHT + (now.getMinutes() / 60) * SLOT_HEIGHT;
}

export function DayColumn({
  date,
  slots,
  mode,
  selectedSlotIds,
  onSlotClick,
  onOwnerBlock,
}: Props) {
  const today = isToday(date);
  const slotByHour = new Map(slots.map((s) => [s.hour, s]));

  const [nowTopPx, setNowTopPx] = useState<number>(() =>
    getCurrentTimeTopPx(new Date())
  );

  useEffect(() => {
    if (!today) return;
    const tick = () => setNowTopPx(getCurrentTimeTopPx(new Date()));
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [today]);

  return (
    <div className="flex flex-col min-w-0">
      <div
        className={`
          sticky top-0 z-10 flex flex-col items-center justify-center
          h-14 border-b border-r bg-white text-sm font-medium
          ${today ? "text-blue-600" : "text-gray-700"}
        `}
      >
        <span>{getDayLabel(date)}</span>
        <span
          className={`
            mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm
            ${today ? "bg-blue-600 text-white" : ""}
          `}
        >
          {formatDate(date)}
        </span>
      </div>

      <div className="relative flex flex-col border-r">
        {today && (
          <div
            className="absolute left-0 right-0 z-10 flex items-center pointer-events-none"
            style={{ top: nowTopPx }}
          >
            <div className="w-2 h-2 rounded-full bg-red-500 -ml-1 flex-shrink-0" />
            <div className="flex-1 h-0.5 bg-red-500" />
          </div>
        )}

        {Array.from({ length: 24 }, (_, hour) => {
          const slot = slotByHour.get(hour);
          if (!slot) {
            return (
              <div
                key={hour}
                className="h-10 border-b bg-gray-50 border-gray-100"
              />
            );
          }
          return (
            <div key={hour} className="border-b border-gray-100">
              <TimeSlot
                slot={slot}
                mode={mode}
                isPast={isPastSlot(date, hour)}
                isSelected={selectedSlotIds?.has(slot.id)}
                onClick={onSlotClick}
                onOwnerBlock={onOwnerBlock}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
