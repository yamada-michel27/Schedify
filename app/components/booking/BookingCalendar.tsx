"use client";

import { useState } from "react";
import type { Slot } from "@/app/types";
import { WeekCalendar } from "@/app/components/calendar/WeekCalendar";
import { BookingModal } from "./BookingModal";
import { Button } from "@/app/components/ui/Button";

type Props = {
  slots: Slot[];
  /** ログイン中の予約者のニックネーム（予約フォームに表示） */
  nickname: string;
};

export function BookingCalendar({ slots, nickname }: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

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

  const handleSuccess = () => {
    setIsModalOpen(false);
    setSelectedIds(new Set());
    setIsCompleted(true);
  };

  if (isCompleted) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <div className="text-5xl">✅</div>
        <p className="text-xl font-semibold text-gray-800">予約が完了しました</p>
        <p className="text-sm text-gray-500">ご予約ありがとうございます。</p>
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
