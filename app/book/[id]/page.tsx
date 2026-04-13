import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { BookingCalendar } from "@/app/components/booking/BookingCalendar";
import type { Slot } from "@/app/types";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function BookPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  // オーナーの存在確認
  const { data: owner } = await supabase
    .from("owners")
    .select("id, name")
    .eq("public_id", id)
    .single();

  if (!owner) notFound();

  // 公開中のスロットのみ取得
  const { data: slots, error } = await supabase
    .from("slots")
    .select("id, date, hour, status")
    .eq("owner_id", owner.id)
    .eq("status", "available")
    .order("date")
    .order("hour");

  if (error) throw new Error(error.message);

  const normalizedSlots: Slot[] = (slots ?? []).map((s) => ({
    id: s.id,
    date: s.date,
    hour: s.hour,
    status: s.status,
  }));

  return (
    <div className="flex flex-col min-h-full">
      <header className="border-b bg-white px-6 py-3">
        <h1 className="text-lg font-semibold text-gray-900">Schedify</h1>
        <p className="text-sm text-gray-500">{owner.name} の予約ページ</p>
      </header>

      <main className="flex-1 p-6">
        <p className="mb-4 text-sm text-gray-600">
          予約したい時間帯をクリックして選択し、「予約する」ボタンを押してください。
        </p>
        <BookingCalendar slots={normalizedSlots} />
      </main>
    </div>
  );
}
