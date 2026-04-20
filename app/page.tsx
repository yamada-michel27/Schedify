import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function RootPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Ownerか判定
  const { data: owner } = await supabase
    .from("owners")
    .select("id")
    .eq("id", user.id)
    .single();

  if (owner) redirect("/dashboard");

  // ニックネーム未設定のVisitorはセットアップへ
  const { data: visitor } = await supabase
    .from("visitors")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!visitor) redirect("/setup/nickname");

  // ニックネーム設定済みVisitorはオーナーの予約ページへリダイレクト
  const { data: bookOwner } = await supabase
    .from("owners")
    .select("public_id")
    .limit(1)
    .single();

  if (bookOwner) redirect(`/book/${bookOwner.public_id}`);

  return (
    <div className="flex min-h-full items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Schedify</h1>
        <p className="text-sm text-gray-600">
          予約するには、オーナーから共有された予約URLにアクセスしてください。
        </p>
      </div>
    </div>
  );
}
