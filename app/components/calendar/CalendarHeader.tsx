"use client";

import { Button } from "@/app/components/ui/Button";
import type { WeekRange } from "@/app/types";

type Props = {
  weekRange: WeekRange;
  onPrev: () => void;
  onNext: () => void;
};

function formatWeekLabel(range: WeekRange): string {
  const { monday, sunday } = range;
  const m = monday;
  const s = sunday;
  const sameMonth = m.getMonth() === s.getMonth();

  const fmt = (d: Date) =>
    `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;

  return sameMonth
    ? `${m.getFullYear()}年${m.getMonth() + 1}月${m.getDate()}日 〜 ${s.getDate()}日`
    : `${fmt(m)} 〜 ${fmt(s)}`;
}

export function CalendarHeader({ weekRange, onPrev, onNext }: Props) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
      <Button variant="secondary" onClick={onPrev}>
        ← 前の週
      </Button>
      <span className="text-sm font-medium text-gray-700">
        {formatWeekLabel(weekRange)}
      </span>
      <Button variant="secondary" onClick={onNext}>
        次の週 →
      </Button>
    </div>
  );
}
