"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** 予約者：スロットを予約する */
export async function createBooking(slotIds: string[]) {
  if (slotIds.length === 0) throw new Error("スロットを選択してください");

  const supabase = await createClient();

  const { error } = await supabase
    .from("bookings")
    .insert(slotIds.map((slotId) => ({ slot_id: slotId })));

  if (error) throw new Error(error.message);

  revalidatePath("/book/[id]", "page");
}
