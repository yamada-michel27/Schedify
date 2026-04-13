"use client";

import type { Slot, SlotStatus } from "@/app/types";

type Props = {
  slot: Slot;
  /** "owner" : クリックでステータス切り替え / "booking" : 複数選択 */
  mode: "owner" | "booking";
  isSelected?: boolean;
  onClick?: (slot: Slot) => void;
};

const statusStyles: Record<SlotStatus, string> = {
  available: "bg-green-100 hover:bg-green-200 border-green-300 cursor-pointer",
  unavailable: "bg-gray-100 border-gray-200 cursor-default",
  booked: "bg-blue-100 border-blue-200 cursor-default",
};

const ownerUnavailableStyle =
  "bg-gray-100 hover:bg-gray-200 border-gray-300 cursor-pointer";

export function TimeSlot({ slot, mode, isSelected = false, onClick }: Props) {
  const isClickable =
    mode === "owner" || (mode === "booking" && slot.status === "available");

  // オーナーモードでは unavailable もクリックして戻せる
  const styleKey =
    mode === "owner" && slot.status === "unavailable"
      ? null
      : slot.status;

  const baseStyle = styleKey
    ? statusStyles[styleKey]
    : ownerUnavailableStyle;

  return (
    <div
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={() => isClickable && onClick?.(slot)}
      onKeyDown={(e) => {
        if (isClickable && (e.key === "Enter" || e.key === " ")) {
          onClick?.(slot);
        }
      }}
      className={`
        h-10 border rounded-sm text-xs flex items-center justify-center
        select-none transition-colors
        ${baseStyle}
        ${isSelected ? "ring-2 ring-blue-500 ring-offset-1" : ""}
      `}
    >
      {/* オーナー：予約件数を表示 */}
      {mode === "owner" && slot.bookingCount != null && slot.bookingCount > 0 && (
        <span className="font-medium text-blue-700">{slot.bookingCount}件</span>
      )}

      {/* 予約者：選択中を表示 */}
      {mode === "booking" && isSelected && (
        <span className="font-medium text-blue-700">✓</span>
      )}
    </div>
  );
}
