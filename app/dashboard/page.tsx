import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { OwnerCalendar } from "@/app/components/owner/OwnerCalendar";
import { Button } from "@/app/components/ui/Button";
import { logout } from "@/app/actions/auth";
import type { Slot } from "@/app/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  // 認証チェック（middlewareのバックアップ）
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // スロット一覧を取得（予約件数付き）
  const { data: slots, error } = await supabase
    .from("slots")
    .select("id, date, hour, status, bookings(count)")
    .eq("owner_id", user.id)
    .order("date")
    .order("hour");

  if (error) throw new Error(error.message);

  const normalizedSlots: Slot[] = (slots ?? []).map((s) => ({
    id: s.id,
    date: s.date,
    hour: s.hour,
    status: s.status,
    bookingCount: (s.bookings as { count: number }[])?.[0]?.count ?? 0,
  }));

  return (
    <div className="flex flex-col min-h-full">
      {/* ナビゲーションバー */}
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <h1 className="text-lg font-semibold text-gray-900">Schedify</h1>
        <form action={logout}>
          <Button type="submit" variant="ghost">
            ログアウト
          </Button>
        </form>
      </header>

      {/* メインコンテンツ */}
      <main className="flex-1 p-6">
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
