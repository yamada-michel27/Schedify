import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { BookingCalendar } from "@/app/components/booking/BookingCalendar";
import type { Slot } from "@/app/types";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function BookPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  // 認証チェック（middlewareのバックアップ）
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/book/${id}`)}`);

  // オーナーの存在確認
  const { data: owner } = await supabase
    .from("owners")
    .select("id, name")
    .eq("public_id", id)
    .single();

  if (!owner) notFound();

  // オーナー本人はこのページで予約不可
  if (user.id === owner.id) redirect("/dashboard");

  // visitorsレコードの確認（ニックネーム設定済みか）
  const { data: visitor } = await supabase
    .from("visitors")
    .select("nickname")
    .eq("id", user.id)
    .single();

  if (!visitor) {
    redirect(`/setup/nickname?next=${encodeURIComponent(`/book/${id}`)}`);
  }

  // available（予約可）と booked（予約済み）を取得。unavailable（オーナーブロック）は除外
  const { data: slots, error } = await supabase
    .from("slots")
    .select("id, date, hour, status, owner_label")
    .eq("owner_id", owner.id)
    .in("status", ["available", "booked"])
    .order("date")
    .order("hour");

  if (error) throw new Error(error.message);

  const normalizedSlots: Slot[] = (slots ?? []).map((s) => ({
    id: s.id,
    date: s.date,
    hour: s.hour,
    status: s.status,
    owner_label: s.owner_label ?? undefined,
  }));

  return (
    <div className="flex flex-col min-h-full">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Schedify</h1>
          <p className="text-sm text-gray-500">{owner.name} の予約ページ</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-800">{visitor.nickname}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
          <Link
            href="/profile"
            className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            プロフィール
          </Link>
        </div>
      </header>

      <main className="flex-1 p-6">
        <p className="mb-1 text-sm text-gray-600">
          予約したい時間帯をクリックして選択し、「予約する」ボタンを押してください。
        </p>
        <p className="mb-4 text-xs text-gray-400">
          予約者名：{visitor.nickname}
        </p>
        <BookingCalendar slots={normalizedSlots} nickname={visitor.nickname} bookingPagePath={`/book/${id}`} />
        <p className="mt-4 text-xs text-gray-400">
          ※ オーナーは予約を勝手に削除する可能性があります
        </p>
      </main>
    </div>
  );
}
