"use client";

import { useOptimistic, useTransition } from "react";
import type { Slot } from "@/app/types";
import { WeekCalendar } from "@/app/components/calendar/WeekCalendar";
import { toggleSlotStatus } from "@/app/actions/slots";

type Props = {
  slots: Slot[];
};

export function OwnerCalendar({ slots }: Props) {
  const [, startTransition] = useTransition();

  // 楽観的UI：サーバーレスポンスを待たずにUIを即時更新
  const [optimisticSlots, updateOptimisticSlot] = useOptimistic(
    slots,
    (current: Slot[], updatedSlot: Slot) =>
      current.map((s) => (s.id === updatedSlot.id ? updatedSlot : s))
  );

  const handleSlotClick = (slot: Slot) => {
    const nextStatus = slot.status === "available" ? "unavailable" : "available";
    const optimistic: Slot = { ...slot, status: nextStatus };

    startTransition(async () => {
      updateOptimisticSlot(optimistic);
      await toggleSlotStatus(slot.id, nextStatus);
    });
  };

  return (
    <WeekCalendar
      slots={optimisticSlots}
      mode="owner"
      onSlotClick={handleSlotClick}
    />
  );
}
