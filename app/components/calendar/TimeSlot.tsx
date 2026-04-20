"use client";

import type { Slot } from "@/app/types";

type Props = {
  slot: Slot;
  mode: "owner" | "booking";
  isPast?: boolean;
  isSelected?: boolean;
  onClick?: (slot: Slot) => void;
  onOwnerBlock?: (slot: Slot) => void;
};

function getStyle(slot: Slot, mode: "owner" | "booking", isPast: boolean): string {
  if (mode === "owner") {
    switch (slot.status) {
      case "available":
        return isPast
          ? "bg-green-50 border-green-200 cursor-default opacity-50"
          : "bg-green-100 hover:bg-green-200 border-green-300 cursor-pointer";
      case "unavailable":
        return isPast
          ? "bg-gray-50 border-gray-200 cursor-default opacity-50"
          : "bg-gray-100 hover:bg-gray-200 border-gray-300 cursor-pointer";
      case "booked":
        return slot.booking
          ? "bg-blue-100 hover:bg-blue-200 border-blue-300 cursor-pointer"
          : "bg-red-100 hover:bg-red-200 border-red-300 cursor-pointer";
    }
  }
  // booking mode: 過去のavailableは予約不可
  if (isPast && slot.status === "available") {
    return "bg-gray-100 border-gray-200 cursor-default";
  }
  switch (slot.status) {
    case "available":
      return "bg-green-100 hover:bg-green-200 border-green-300 cursor-pointer";
    case "unavailable":
      return "bg-gray-100 border-gray-200 cursor-default";
    case "booked":
      return "bg-red-100 border-red-200 cursor-default";
  }
}

export function TimeSlot({ slot, mode, isPast = false, isSelected = false, onClick, onOwnerBlock }: Props) {
  const isClickable = (() => {
    if (mode === "booking") {
      return !isPast && slot.status === "available";
    }
    // owner mode
    if (isPast) {
      // 過去: booked のみクリック可（詳細確認）、available/unavailable はトグル不可
      return slot.status === "booked";
    }
    return true;
  })();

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
        ${getStyle(slot, mode, isPast)}
        ${isSelected ? "ring-2 ring-blue-500 ring-offset-1" : ""}
      `}
    >
      {mode === "owner" && slot.status === "booked" && slot.booking && (
        <span className="font-medium text-blue-700 truncate px-1">
          {slot.owner_label ? slot.owner_label : "1件"}
        </span>
      )}

      {mode === "owner" && slot.status === "booked" && !slot.booking && (
        <span className="font-medium text-red-500 truncate px-1">
          {slot.owner_label ?? "ブロック"}
        </span>
      )}

      {/* 過去でもオーナーはavailableスロットをブロックできる */}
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

      {mode === "booking" && isSelected && (
        <span className="font-medium text-blue-700">✓</span>
      )}

      {mode === "booking" && slot.status === "booked" && !isSelected && (
        <span className="font-medium text-red-400 truncate px-1">
          {slot.owner_label ?? "×"}
        </span>
      )}
    </div>
  );
}
