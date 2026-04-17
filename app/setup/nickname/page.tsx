import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { NicknameForm } from "./NicknameForm";

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function NicknameSetupPage({ searchParams }: Props) {
  const { next = "/" } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 未ログインは /auth/login へ
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(next)}`);

  // すでにニックネームが設定済みならスキップ
  const { data: visitor } = await supabase
    .from("visitors")
    .select("id")
    .eq("id", user.id)
    .single();

  if (visitor) redirect(next);

  return (
    <div className="flex min-h-full items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Schedify</h1>
          <p className="mt-1 text-sm text-gray-500">はじめてのログインです</p>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-base font-semibold text-gray-800 mb-4">
            ニックネームを設定してください
          </h2>
          <NicknameForm next={next} />
        </div>
      </div>
    </div>
  );
}
