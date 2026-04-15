"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Medium } from "@/app/types";

/** 予約者：スロットを予約する */
export async function createBooking(
  slotIds: string[],
  name: string,
  notes: string | null,
  medium: Medium | null,
) {
  if (slotIds.length === 0) throw new Error("スロットを選択してください");
  if (!name.trim()) throw new Error("名前を入力してください");

  const supabase = await createClient();

  const { error } = await supabase.from("bookings").insert(
    slotIds.map((slotId) => ({
      slot_id: slotId,
      name: name.trim(),
      notes: notes?.trim() || null,
      medium: medium || null,
    })),
  );

  if (error) throw new Error(error.message);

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
