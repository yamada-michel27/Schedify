"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { SlotStatus } from "@/app/types";

/** オーナー：スロットのステータスを切り替える */
export async function toggleSlotStatus(slotId: string, nextStatus: SlotStatus) {
  const supabase = await createClient();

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

/** オーナー：スロットを手動でブロック（status='booked'）しラベルを設定 */
export async function ownerMarkAsBooked(slotId: string, label: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("slots")
    .update({ status: "booked", owner_label: label || null })
    .eq("id", slotId);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
}

/** オーナー：手動ブロックを解除してavailableに戻す */
export async function ownerUnmarkBooked(slotId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("slots")
    .update({ status: "available", owner_label: null })
    .eq("id", slotId);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
}

/** オーナー：booked スロット（visitor予約済み含む）にラベルを設定・更新 */
export async function updateSlotLabel(slotId: string, label: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("slots")
    .update({ owner_label: label || null })
    .eq("id", slotId);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
}
