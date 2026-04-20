"use client";

import type { Slot } from "@/app/types";

type Props = {
  slot: Slot;
  /** "owner" : クリックでステータス切り替え or 詳細表示 / "booking" : 複数選択 */
  mode: "owner" | "booking";
  isSelected?: boolean;
  onClick?: (slot: Slot) => void;
};

function getStyle(slot: Slot, mode: "owner" | "booking"): string {
  if (mode === "owner") {
    switch (slot.status) {
      case "available":
        return "bg-green-100 hover:bg-green-200 border-green-300 cursor-pointer";
      case "unavailable":
        return "bg-gray-100 hover:bg-gray-200 border-gray-300 cursor-pointer";
      case "booked":
        return "bg-blue-100 hover:bg-blue-200 border-blue-300 cursor-pointer";
    }
  }
  // booking mode
  switch (slot.status) {
    case "available":
      return "bg-green-100 hover:bg-green-200 border-green-300 cursor-pointer";
    case "unavailable":
      return "bg-gray-100 border-gray-200 cursor-default";
    case "booked":
      return "bg-red-100 border-red-200 cursor-default";
  }
}

export function TimeSlot({ slot, mode, isSelected = false, onClick }: Props) {
  const isClickable =
    mode === "owner" || (mode === "booking" && slot.status === "available");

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
        ${getStyle(slot, mode)}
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

      {/* 予約者：予約済みを表示 */}
      {mode === "booking" && slot.status === "booked" && (
        <span className="font-medium text-red-400">×</span>
      )}
    </div>
  );
}
