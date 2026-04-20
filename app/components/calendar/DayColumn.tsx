"use client";

import type { Slot } from "@/app/types";
import { TimeSlot } from "./TimeSlot";

type Props = {
  /** "2026-04-13" 形式 */
  date: string;
  /** この日の全スロット（hour 0-23） */
  slots: Slot[];
  mode: "owner" | "booking";
  selectedSlotIds?: Set<string>;
  onSlotClick?: (slot: Slot) => void;
  onOwnerBlock?: (slot: Slot) => void;
};

const DAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"];

function getDayLabel(dateStr: string): string {
  const date = new Date(dateStr);
  // getDay(): 0=日, 1=月...
  const index = (date.getDay() + 6) % 7; // 月=0 に変換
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

export function DayColumn({
  date,
  slots,
  mode,
  selectedSlotIds,
  onSlotClick,
  onOwnerBlock,
}: Props) {
  const today = isToday(date);

  // hour 0-23 の順でスロットをマップ
  const slotByHour = new Map(slots.map((s) => [s.hour, s]));

  return (
    <div className="flex flex-col min-w-0">
      {/* ヘッダー：曜日・日付 */}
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

      {/* スロット列（0〜23時） */}
      <div className="flex flex-col border-r">
        {Array.from({ length: 24 }, (_, hour) => {
          const slot = slotByHour.get(hour);
          if (!slot) {
            // データがない時間帯はグレーのプレースホルダー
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
