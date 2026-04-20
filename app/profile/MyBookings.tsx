"use client";

import { useState, useTransition } from "react";
import type { MyBooking } from "@/app/actions/bookings";
import { cancelMyBooking } from "@/app/actions/bookings";

const MEDIUM_LABEL: Record<string, string> = {
  discord: "Discord",
  line_call: "LINE電話",
  visit: "遊びにくるか",
};

function formatSlot(date: string, hour: number): string {
  const d = new Date(`${date}T00:00:00`);
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const w = weekdays[d.getDay()];
  return `${m}月${day}日（${w}） ${hour}:00〜${hour + 1}:00`;
}

function UpcomingBookingCard({ booking }: { booking: MyBooking }) {
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleCancel() {
    startTransition(async () => {
      await cancelMyBooking(booking.id);
      setConfirming(false);
    });
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 space-y-1">
      <p className="text-sm font-medium text-gray-800">
        {formatSlot(booking.slot.date, booking.slot.hour)}
      </p>
      {booking.medium && (
        <p className="text-xs text-gray-500">
          {MEDIUM_LABEL[booking.medium] ?? booking.medium}
        </p>
      )}
      {booking.notes && (
        <p className="text-xs text-gray-400">{booking.notes}</p>
      )}

      {confirming ? (
        <div className="flex items-center gap-3 pt-1">
          <span className="text-xs text-gray-600">削除しますか？</span>
          <button
            onClick={handleCancel}
            disabled={isPending}
            className="text-xs text-red-600 hover:text-red-700 font-medium disabled:opacity-50"
          >
            {isPending ? "削除中..." : "削除する"}
          </button>
          <button
            onClick={() => setConfirming(false)}
            disabled={isPending}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            戻る
          </button>
        </div>
      ) : (
        <div className="pt-1">
          <button
            onClick={() => setConfirming(true)}
            className="text-xs text-gray-400 hover:text-red-500 transition-colors"
          >
            キャンセル
          </button>
        </div>
      )}
    </div>
  );
}

function PastBookingCard({ booking }: { booking: MyBooking }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 space-y-1">
      <p className="text-sm font-medium text-gray-800">
        {formatSlot(booking.slot.date, booking.slot.hour)}
      </p>
      {booking.medium && (
        <p className="text-xs text-gray-500">
          {MEDIUM_LABEL[booking.medium] ?? booking.medium}
        </p>
      )}
      {booking.notes && (
        <p className="text-xs text-gray-400">{booking.notes}</p>
      )}
    </div>
  );
}

export function MyBookings({ bookings }: { bookings: MyBooking[] }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming: MyBooking[] = [];
  const past: MyBooking[] = [];

  for (const b of bookings) {
    const slotDate = new Date(`${b.slot.date}T00:00:00`);
    if (slotDate >= today) {
      upcoming.push(b);
    } else {
      past.push(b);
    }
  }

  upcoming.sort(
    (a, b) =>
      new Date(`${a.slot.date}T${String(a.slot.hour).padStart(2, "0")}:00:00`).getTime() -
      new Date(`${b.slot.date}T${String(b.slot.hour).padStart(2, "0")}:00:00`).getTime()
  );

  past.sort(
    (a, b) =>
      new Date(`${b.slot.date}T${String(b.slot.hour).padStart(2, "0")}:00:00`).getTime() -
      new Date(`${a.slot.date}T${String(a.slot.hour).padStart(2, "0")}:00:00`).getTime()
  );

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">これからの予約</h3>
        {upcoming.length === 0 ? (
          <p className="text-sm text-gray-400">予約はありません</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((b) => (
              <UpcomingBookingCard key={b.id} booking={b} />
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">過去の予約</h3>
        {past.length === 0 ? (
          <p className="text-sm text-gray-400">過去の予約はありません</p>
        ) : (
          <div className="space-y-2">
            {past.map((b) => (
              <PastBookingCard key={b.id} booking={b} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
