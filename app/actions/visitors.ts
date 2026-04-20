"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** 予約者：ニックネームを設定する（初回登録・更新共用） */
export async function setupNickname(nickname: string, next: string) {
  const trimmed = nickname.trim();
  if (!trimmed) throw new Error("ニックネームを入力してください");

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("visitors")
    .upsert({ id: user.id, nickname: trimmed });

  if (error) throw new Error(error.message);

  // nextが/book/で始まる場合のみ使用、それ以外はオーナーの予約ページへ
  let destination = next?.startsWith("/book/") ? next : null;
  if (!destination) {
    const { data: owner } = await supabase
      .from("owners")
      .select("public_id")
      .limit(1)
      .single();
    destination = owner ? `/book/${owner.public_id}` : "/";
  }

  redirect(destination);
}

/** 予約者：ニックネームを更新する（プロフィール画面用） */
export async function updateNickname(nickname: string) {
  const trimmed = nickname.trim();
  if (!trimmed) throw new Error("ニックネームを入力してください");

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("visitors")
    .update({ nickname: trimmed })
    .eq("id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/profile");
}
