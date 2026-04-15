"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/app/components/ui/Modal";
import { Button } from "@/app/components/ui/Button";
import { createBooking } from "@/app/actions/bookings";
import type { Medium, Slot } from "@/app/types";
import { MEDIUM_LABELS } from "@/app/types";

type Props = {
  isOpen: boolean;
  selectedSlots: Slot[];
  onClose: () => void;
  onSuccess: () => void;
};

function formatSlotLabel(slot: Slot): string {
  const date = new Date(slot.date);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}/${day} ${String(slot.hour).padStart(2, "0")}:00〜${String(slot.hour + 1).padStart(2, "0")}:00`;
}

const MEDIUM_OPTIONS: { value: Medium; label: string }[] = [
  { value: "discord", label: MEDIUM_LABELS.discord },
  { value: "line_call", label: MEDIUM_LABELS.line_call },
  { value: "visit", label: MEDIUM_LABELS.visit },
];

export function BookingModal({ isOpen, selectedSlots, onClose, onSuccess }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [medium, setMedium] = useState<Medium | "">("");

  const handleClose = () => {
    if (isPending) return;
    setName("");
    setNotes("");
    setMedium("");
    setError(null);
    onClose();
  };

  const handleConfirm = () => {
    if (!name.trim()) {
      setError("名前を入力してください");
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await createBooking(
          selectedSlots.map((s) => s.id),
          name,
          notes || null,
          medium || null,
        );
        setName("");
        setNotes("");
        setMedium("");
        onSuccess();
      } catch (e) {
        setError(e instanceof Error ? e.message : "予約に失敗しました");
      }
    });
  };

  return (
    <Modal isOpen={isOpen} title="予約の確認" onClose={handleClose}>
      <div className="space-y-4">
        {/* 選択したスロット一覧 */}
        <div>
          <p className="text-sm text-gray-600 mb-1">予約日時：</p>
          <ul className="space-y-1 rounded-md bg-gray-50 p-3">
            {selectedSlots.map((slot) => (
              <li key={slot.id} className="text-sm text-gray-700">
                {formatSlotLabel(slot)}
              </li>
            ))}
          </ul>
        </div>

        {/* 名前（必須） */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            名前 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例: 山田太郎"
            disabled={isPending}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              disabled:bg-gray-50 disabled:text-gray-500"
          />
        </div>

        {/* 内容（任意） */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            内容
            <span className="ml-1 text-xs text-gray-400">（任意）</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="何か伝えたいことがあれば"
            rows={3}
            disabled={isPending}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              disabled:bg-gray-50 disabled:text-gray-500 resize-none"
          />
        </div>

        {/* 媒体（任意） */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            参加方法
            <span className="ml-1 text-xs text-gray-400">（任意）</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {MEDIUM_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={isPending}
                onClick={() => setMedium(medium === opt.value ? "" : opt.value)}
                className={`rounded-full px-3 py-1 text-sm border transition-colors
                  ${
                    medium === opt.value
                      ? "bg-blue-500 text-white border-blue-500"
                      : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                  }
                  disabled:opacity-50`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={handleClose} disabled={isPending}>
            キャンセル
          </Button>
          <Button onClick={handleConfirm} disabled={isPending}>
            {isPending ? "送信中..." : "予約する"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
