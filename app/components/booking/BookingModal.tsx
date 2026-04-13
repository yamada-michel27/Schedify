"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/app/components/ui/Modal";
import { Button } from "@/app/components/ui/Button";
import { createBooking } from "@/app/actions/bookings";
import type { Slot } from "@/app/types";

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

export function BookingModal({ isOpen, selectedSlots, onClose, onSuccess }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = () => {
    setError(null);
    startTransition(async () => {
      try {
        await createBooking(selectedSlots.map((s) => s.id));
        onSuccess();
      } catch (e) {
        setError(e instanceof Error ? e.message : "予約に失敗しました");
      }
    });
  };

  return (
    <Modal isOpen={isOpen} title="予約の確認" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-gray-600">以下の日時を予約します：</p>

        <ul className="space-y-1 rounded-md bg-gray-50 p-3">
          {selectedSlots.map((slot) => (
            <li key={slot.id} className="text-sm text-gray-700">
              {formatSlotLabel(slot)}
            </li>
          ))}
        </ul>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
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
