"use client";

import { Button } from "@/app/components/ui/Button";
import type { WeekRange } from "@/app/types";

type Props = {
  weekRange: WeekRange;
  canGoPrev: boolean;
  canGoNext: boolean;
  onPrev: () => void;
  onNext: () => void;
};

function formatWeekLabel(range: WeekRange): string {
  const { start, end } = range;
  const sameMonth = start.getMonth() === end.getMonth();

  const fmt = (d: Date) =>
    `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;

  return sameMonth
    ? `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日 〜 ${end.getDate()}日`
    : `${fmt(start)} 〜 ${fmt(end)}`;
}

export function CalendarHeader({ weekRange, canGoPrev, canGoNext, onPrev, onNext }: Props) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
      <Button variant="secondary" onClick={onPrev} disabled={!canGoPrev}>
        ← 前の週
      </Button>
      <span className="text-sm font-medium text-gray-700">
        {formatWeekLabel(weekRange)}
      </span>
      <Button variant="secondary" onClick={onNext} disabled={!canGoNext}>
        次の週 →
      </Button>
    </div>
  );
}
