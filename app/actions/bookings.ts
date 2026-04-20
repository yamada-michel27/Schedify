"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Medium } from "@/app/types";

/** 予約者：スロットを予約する */
export async function createBooking(
  slotIds: string[],
  notes: string | null,
  medium: Medium | null,
) {
  if (slotIds.length === 0) throw new Error("スロットを選択してください");

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // サーバー側でニックネームを取得（クライアントから受け取らない）
  const { data: visitor } = await supabase
    .from("visitors")
    .select("nickname")
    .eq("id", user.id)
    .single();

  if (!visitor) throw new Error("プロフィール設定が完了していません");

  const { error } = await supabase.from("bookings").insert(
    slotIds.map((slotId) => ({
      slot_id: slotId,
      visitor_id: user.id,
      name: visitor.nickname,
      notes: notes?.trim() || null,
      medium: medium || null,
    })),
  );

  if (error) {
    if (error.message.includes("row-level security")) {
      throw new Error("この予約枠は現在受け付けていません。別の日時をお選びください。");
    }
    throw new Error(error.message);
  }

  revalidatePath("/book/[id]", "page");
}

/** オーナー：予約を取り消す */
export async function cancelBooking(bookingId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
}
