"use client";

import type { Slot } from "@/app/types";

type Props = {
  slot: Slot;
  /** "owner" : クリックでステータス切り替え or 詳細表示 / "booking" : 複数選択 */
  mode: "owner" | "booking";
  isSelected?: boolean;
  onClick?: (slot: Slot) => void;
  /** オーナーモード専用: available スロットをブロックするアイコンボタンのコールバック */
  onOwnerBlock?: (slot: Slot) => void;
};

function getStyle(slot: Slot, mode: "owner" | "booking"): string {
  if (mode === "owner") {
    switch (slot.status) {
      case "available":
        return "bg-green-100 hover:bg-green-200 border-green-300 cursor-pointer";
      case "unavailable":
        return "bg-gray-100 hover:bg-gray-200 border-gray-300 cursor-pointer";
      case "booked":
        // visitor予約あり → 青, オーナー手動ブロック → 赤
        return slot.booking
          ? "bg-blue-100 hover:bg-blue-200 border-blue-300 cursor-pointer"
          : "bg-red-100 hover:bg-red-200 border-red-300 cursor-pointer";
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

export function TimeSlot({ slot, mode, isSelected = false, onClick, onOwnerBlock }: Props) {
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
        relative group h-10 border rounded-sm text-xs flex items-center justify-center
        select-none transition-colors
        ${getStyle(slot, mode)}
        ${isSelected ? "ring-2 ring-blue-500 ring-offset-1" : ""}
      `}
    >
      {/* オーナー：visitor予約件数を表示 */}
      {mode === "owner" && slot.status === "booked" && slot.booking && (
        <span className="font-medium text-blue-700 truncate px-1">
          {slot.owner_label ? slot.owner_label : "1件"}
        </span>
      )}

      {/* オーナー：手動ブロック中のラベルを表示 */}
      {mode === "owner" && slot.status === "booked" && !slot.booking && (
        <span className="font-medium text-red-500 truncate px-1">
          {slot.owner_label ?? "ブロック"}
        </span>
      )}

      {/* オーナー：available スロットにホバーでブロックボタンを表示 */}
      {mode === "owner" && slot.status === "available" && onOwnerBlock && (
        <button
          className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 text-[9px] leading-none text-gray-400 hover:text-red-500 transition-opacity"
          title="ブロック"
          onClick={(e) => {
            e.stopPropagation();
            onOwnerBlock(slot);
          }}
        >
          ◉
        </button>
      )}

      {/* 予約者：選択中を表示 */}
      {mode === "booking" && isSelected && (
        <span className="font-medium text-blue-700">✓</span>
      )}

      {/* 予約者：予約済みを表示（ラベルがあれば表示） */}
      {mode === "booking" && slot.status === "booked" && !isSelected && (
        <span className="font-medium text-red-400 truncate px-1">
          {slot.owner_label ?? "×"}
        </span>
      )}
    </div>
  );
}
