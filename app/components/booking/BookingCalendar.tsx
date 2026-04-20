"use client";

import { useState } from "react";
import type { Medium, Slot } from "@/app/types";
import { MEDIUM_LABELS } from "@/app/types";
import { WeekCalendar } from "@/app/components/calendar/WeekCalendar";
import { BookingModal } from "./BookingModal";
import { Button } from "@/app/components/ui/Button";

const WEEKDAY_LABELS = ["日", "月", "火", "水", "木", "金", "土"];

function formatSlotDetail(slot: Slot): string {
  const date = new Date(slot.date);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = WEEKDAY_LABELS[date.getDay()];
  const start = String(slot.hour).padStart(2, "0");
  const end = String(slot.hour + 1).padStart(2, "0");
  return `${month}月${day}日（${weekday}）${start}:00〜${end}:00`;
}

type Props = {
  slots: Slot[];
  /** ログイン中の予約者のニックネーム（予約フォームに表示） */
  nickname: string;
  bookingPagePath: string;
};

export function BookingCalendar({ slots, nickname, bookingPagePath }: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [completedSlots, setCompletedSlots] = useState<Slot[]>([]);
  const [completedMedium, setCompletedMedium] = useState<Medium | "">("");

  const selectedSlots = slots.filter((s) => selectedIds.has(s.id));

  const handleSlotClick = (slot: Slot) => {
    if (slot.status !== "available") return;

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(slot.id)) {
        next.delete(slot.id);
      } else {
        next.add(slot.id);
      }
      return next;
    });
  };

  const handleSuccess = (medium: Medium | "") => {
    setCompletedSlots(selectedSlots);
    setCompletedMedium(medium);
    setIsModalOpen(false);
    setSelectedIds(new Set());
  };

  if (completedSlots.length > 0) {
    return (
      <div className="flex flex-col items-center gap-6 py-16 text-center">
        <div className="text-5xl">✅</div>
        <p className="text-xl font-semibold text-gray-800">予約が完了しました</p>

        <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-gray-50 p-4 text-left space-y-3">
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">予約日時</p>
            <ul className="space-y-1">
              {completedSlots.map((slot) => (
                <li key={slot.id} className="text-sm text-gray-800">
                  {formatSlotDetail(slot)}
                </li>
              ))}
            </ul>
          </div>
          {completedMedium && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">参加方法</p>
              <p className="text-sm text-gray-800">{MEDIUM_LABELS[completedMedium]}</p>
            </div>
          )}
        </div>

        <a
          href={bookingPagePath}
          className="rounded-md bg-blue-500 px-5 py-2 text-sm font-medium text-white hover:bg-blue-600 transition-colors"
        >
          予約ページへ戻る
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 選択件数バー */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between rounded-md bg-blue-50 px-4 py-3">
          <span className="text-sm text-blue-700">
            {selectedIds.size}件のスロットを選択中
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setSelectedIds(new Set())}
            >
              クリア
            </Button>
            <Button onClick={() => setIsModalOpen(true)}>予約する</Button>
          </div>
        </div>
      )}

      <WeekCalendar
        slots={slots}
        mode="booking"
        selectedSlotIds={selectedIds}
        onSlotClick={handleSlotClick}
      />

      <BookingModal
        isOpen={isModalOpen}
        selectedSlots={selectedSlots}
        nickname={nickname}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
