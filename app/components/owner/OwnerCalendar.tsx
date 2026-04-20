"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { Slot } from "@/app/types";
import { WeekCalendar } from "@/app/components/calendar/WeekCalendar";
import { BookingDetailModal } from "@/app/components/owner/BookingDetailModal";
import { OwnerBlockModal } from "@/app/components/owner/OwnerBlockModal";
import { toggleSlotStatus, ownerMarkAsBooked, ownerUnmarkBooked, updateSlotLabel } from "@/app/actions/slots";
import { cancelBooking } from "@/app/actions/bookings";

type Props = {
  slots: Slot[];
};

export function OwnerCalendar({ slots }: Props) {
  const [, startTransition] = useTransition();
  const [detailSlot, setDetailSlot] = useState<Slot | null>(null);
  const [blockSlot, setBlockSlot] = useState<Slot | null>(null);

  const [optimisticSlots, updateOptimisticSlot] = useOptimistic(
    slots,
    (current: Slot[], updatedSlot: Slot) =>
      current.map((s) => (s.id === updatedSlot.id ? updatedSlot : s)),
  );

  const handleSlotClick = (slot: Slot) => {
    if (slot.status === "booked") {
      // visitor予約あり → 詳細モーダル / オーナーブロック → ブロックモーダル
      if (slot.booking) {
        setDetailSlot(slot);
      } else {
        setBlockSlot(slot);
      }
      return;
    }

    // available / unavailable → ステータスをトグル（既存の one-touch 挙動）
    const nextStatus = slot.status === "available" ? "unavailable" : "available";
    startTransition(async () => {
      updateOptimisticSlot({ ...slot, status: nextStatus });
      await toggleSlotStatus(slot.id, nextStatus);
    });
  };

  // available スロットのブロックアイコンをクリック
  const handleOwnerBlock = (slot: Slot) => {
    setBlockSlot(slot);
  };

  // オーナーブロックモーダル：ブロック実行 or ラベル更新
  const handleBlock = (slotId: string, label: string) => {
    const slot = blockSlot!;
    setBlockSlot(null);

    startTransition(async () => {
      updateOptimisticSlot({ ...slot, status: "booked", owner_label: label || undefined, booking: undefined });
      await ownerMarkAsBooked(slotId, label);
    });
  };

  // オーナーブロックモーダル：ブロック解除
  const handleUnblock = (slotId: string) => {
    const slot = blockSlot!;
    setBlockSlot(null);

    startTransition(async () => {
      updateOptimisticSlot({ ...slot, status: "available", owner_label: undefined });
      await ownerUnmarkBooked(slotId);
    });
  };

  // visitor予約詳細モーダル：予約取り消し
  const handleCancelBooking = (bookingId: string) => {
    const slot = detailSlot!;
    setDetailSlot(null);

    startTransition(async () => {
      updateOptimisticSlot({
        ...slot,
        status: "available",
        owner_label: undefined,
        bookingCount: 0,
        booking: undefined,
      });
      await cancelBooking(bookingId);
    });
  };

  // visitor予約詳細モーダル：ラベル保存
  const handleLabelSave = (slotId: string, label: string) => {
    const slot = detailSlot!;
    setDetailSlot({ ...slot, owner_label: label || undefined });

    startTransition(async () => {
      updateOptimisticSlot({ ...slot, owner_label: label || undefined });
      await updateSlotLabel(slotId, label);
    });
  };

  return (
    <>
      <WeekCalendar
        slots={optimisticSlots}
        mode="owner"
        onSlotClick={handleSlotClick}
        onOwnerBlock={handleOwnerBlock}
      />

      {detailSlot && (
        <BookingDetailModal
          slot={detailSlot}
          onClose={() => setDetailSlot(null)}
          onCancel={handleCancelBooking}
          onLabelSave={handleLabelSave}
        />
      )}

      {blockSlot && (
        <OwnerBlockModal
          slot={blockSlot}
          onClose={() => setBlockSlot(null)}
          onBlock={handleBlock}
          onUnblock={handleUnblock}
        />
      )}
    </>
  );
}
