"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { Slot } from "@/app/types";
import { WeekCalendar } from "@/app/components/calendar/WeekCalendar";
import { BookingDetailModal } from "@/app/components/owner/BookingDetailModal";
import { toggleSlotStatus } from "@/app/actions/slots";
import { cancelBooking } from "@/app/actions/bookings";

type Props = {
  slots: Slot[];
};

export function OwnerCalendar({ slots }: Props) {
  const [, startTransition] = useTransition();
  const [detailSlot, setDetailSlot] = useState<Slot | null>(null);

  // 楽観的UI：サーバーレスポンスを待たずにUIを即時更新
  const [optimisticSlots, updateOptimisticSlot] = useOptimistic(
    slots,
    (current: Slot[], updatedSlot: Slot) =>
      current.map((s) => (s.id === updatedSlot.id ? updatedSlot : s)),
  );

  const handleSlotClick = (slot: Slot) => {
    // 予約済みスロット → 詳細モーダルを開く
    if (slot.status === "booked") {
      setDetailSlot(slot);
      return;
    }

    // available / unavailable → ステータスをトグル
    const nextStatus = slot.status === "available" ? "unavailable" : "available";
    startTransition(async () => {
      updateOptimisticSlot({ ...slot, status: nextStatus });
      await toggleSlotStatus(slot.id, nextStatus);
    });
  };

  const handleCancelBooking = (bookingId: string) => {
    const slot = detailSlot!;
    setDetailSlot(null);

    startTransition(async () => {
      // 楽観的UI：スロットを available に戻す
      updateOptimisticSlot({
        ...slot,
        status: "available",
        bookingCount: 0,
        booking: undefined,
      });
      await cancelBooking(bookingId);
    });
  };

  return (
    <>
      <WeekCalendar
        slots={optimisticSlots}
        mode="owner"
        onSlotClick={handleSlotClick}
      />

      {detailSlot && (
        <BookingDetailModal
          slot={detailSlot}
          onClose={() => setDetailSlot(null)}
          onCancel={handleCancelBooking}
        />
      )}
    </>
  );
}
