import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { OwnerCalendar } from "@/app/components/owner/OwnerCalendar";
import { Button } from "@/app/components/ui/Button";
import { logout } from "@/app/actions/auth";
import type { Booking, Medium, Slot, SlotStatus } from "@/app/types";

export default async function DashboardPage() {
  const supabase = await createClient();

  // 認証チェック（middlewareのバックアップ）
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // スロット一覧を予約詳細付きで取得
  const { data: slots, error } = await supabase
    .from("slots")
    .select("id, date, hour, status, owner_label, bookings(id, name, notes, medium, created_at)")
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
      // bookingがあれば"booked"に派生。DBが直接"booked"のケース（オーナー手動）も保持
      status: booking ? "booked" : (s.status as SlotStatus),
      owner_label: s.owner_label ?? undefined,
      bookingCount: booking ? 1 : 0,
      booking,
    };
  });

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
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-red-200 border border-red-300" />
              ブロック中
            </span>
          </div>
        </div>

        <OwnerCalendar slots={normalizedSlots} />
      </main>
    </div>
  );
}
