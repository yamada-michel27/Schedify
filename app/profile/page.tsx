import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ProfileForm } from "./ProfileForm";
import { MyBookings } from "./MyBookings";
import { getMyBookings } from "@/app/actions/bookings";

export default async function ProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // オーナーはダッシュボードへ
  const { data: owner } = await supabase
    .from("owners")
    .select("id")
    .eq("id", user.id)
    .single();
  if (owner) redirect("/dashboard");

  const { data: bookingOwner } = await supabase
    .from("owners")
    .select("public_id")
    .limit(1)
    .single();

  const { data: visitor } = await supabase
    .from("visitors")
    .select("nickname")
    .eq("id", user.id)
    .single();

  if (!visitor) redirect("/setup/nickname");

  const bookings = await getMyBookings();

  return (
    <div className="flex flex-col min-h-full">
      <header className="flex items-center justify-between border-b bg-white px-6 py-3">
        <h1 className="text-lg font-semibold text-gray-900">Schedify</h1>
        {bookingOwner && (
          <Link
            href={`/book/${bookingOwner.public_id}`}
            className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            予約ページへ
          </Link>
        )}
      </header>

      <main className="flex-1 p-6 max-w-md mx-auto w-full">
        <h2 className="text-base font-medium text-gray-700 mb-6">プロフィール</h2>

        <div className="space-y-6">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1">Googleアカウント</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>

          <ProfileForm nickname={visitor.nickname} email={user.email ?? ""} />
          <hr className="border-gray-100" />
          <MyBookings bookings={bookings} />
        </div>
      </main>
    </div>
  );
}
