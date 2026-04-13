"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { SlotStatus } from "@/app/types";

/** オーナー：スロットのステータスを切り替える */
export async function toggleSlotStatus(slotId: string, nextStatus: SlotStatus) {
  const supabase = await createClient();

  // 認証チェック
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("slots")
    .update({ status: nextStatus })
    .eq("id", slotId);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
}
