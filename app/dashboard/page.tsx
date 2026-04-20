import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { OwnerCalendar } from "@/app/components/owner/OwnerCalendar";
import { Button } from "@/app/components/ui/Button";
import { CopyUrlButton } from "@/app/components/ui/CopyUrlButton";
import { logout } from "@/app/actions/auth";
import type { Booking, Medium, Slot } from "@/app/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  // 認証チェック（middlewareのバックアップ）
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // オーナー情報を取得（予約URL用のpublic_idが必要）
  const { data: owner } = await supabase
    .from("owners")
    .select("public_id")
    .eq("id", user.id)
    .single();

  // スロット一覧を予約詳細付きで取得
  const { data: slots, error } = await supabase
    .from("slots")
    .select("id, date, hour, status, bookings(id, name, notes, medium, created_at)")
    .eq("owner_id", user.id)
    .order("date")
    .order("hour");

  if (error) throw new Error(error.message);

  type BookingRow = {
    id: string;
    name: string;
    notes: string | null;
    medium: string | null;
    created_at: string;
  };

  const normalizedSlots: Slot[] = (slots ?? []).map((s) => {
    const row = (s.bookings as BookingRow[])?.[0] ?? null;
    const booking: Booking | undefined = row
      ? {
          id: row.id,
          name: row.name,
          notes: row.notes,
          medium: row.medium as Medium | null,
          created_at: row.created_at,
        }
      : undefined;

    return {
      id: s.id,
      date: s.date,
      hour: s.hour,
      // DBのstatusはavailable/unavailableのみ。予約があればフロントで"booked"に派生
      status: booking ? "booked" : s.status,
      bookingCount: booking ? 1 : 0,
      booking,
    };
  });

  // 予約URLの組み立て（サーバーサイドでoriginを取得）
  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") ? "http" : "https";
  const bookingUrl = owner
    ? `${protocol}://${host}/book/${owner.public_id}`
    : null;

  return (
    <div className="flex flex-col min-h-full">
      {/* ナビゲーションバー */}
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <h1 className="text-lg font-semibold text-gray-900">Schedify</h1>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-800">
              {user.user_metadata?.full_name ?? user.email}
            </p>
            {user.user_metadata?.full_name && (
              <p className="text-xs text-gray-500">{user.email}</p>
            )}
          </div>
          <form action={logout}>
            <Button type="submit" variant="ghost">
              ログアウト
            </Button>
          </form>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="flex-1 p-6">
        {/* 予約URL */}
        {bookingUrl && (
          <div className="mb-5 rounded-md border border-gray-200 bg-gray-50 px-4 py-3 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 mb-0.5">予約ページのURL</p>
              <p className="text-sm font-mono text-gray-800 truncate">{bookingUrl}</p>
            </div>
            <CopyUrlButton url={bookingUrl} />
          </div>
        )}

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-medium text-gray-700">スロット管理</h2>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-green-200 border border-green-300" />
              公開中
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-gray-200 border border-gray-300" />
              非公開
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-blue-200 border border-blue-300" />
              予約あり
            </span>
          </div>
        </div>

        <OwnerCalendar slots={normalizedSlots} />
      </main>
    </div>
  );
}
