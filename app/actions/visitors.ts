"use server";

import { redirect } from "next/navigation";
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

  redirect(next || "/");
}
