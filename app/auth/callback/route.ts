import { createServerClient } from "@supabase/ssr";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (!code) {
    return NextResponse.redirect(new URL("/auth/login?error=missing_code", request.url));
  }

  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !user) {
    return NextResponse.redirect(new URL("/auth/login?error=auth_failed", request.url));
  }

  const ownerEmail = process.env.OWNER_GOOGLE_EMAIL;

  // ===== オーナーの場合 =====
  if (user.email === ownerEmail) {
    const admin = createAdminClient();

    // ownersレコードがなければ作成（初回ログイン時のみ）
    const { data: existing } = await admin
      .from("owners")
      .select("id")
      .eq("id", user.id)
      .single();

    if (!existing) {
      const name =
        (user.user_metadata?.full_name as string | undefined) ??
        user.email!.split("@")[0];

      await admin.from("owners").insert({ id: user.id, name });

      const today = new Date();
      const end = new Date(today);
      end.setDate(end.getDate() + 13 * 7 - 1);

      await admin.rpc("generate_slots", {
        p_owner_id: user.id,
        p_start: today.toISOString().split("T")[0],
        p_end: end.toISOString().split("T")[0],
      });
    }

    return NextResponse.redirect(new URL("/dashboard", origin));
  }

  // ===== 予約者の場合 =====
  const { data: visitor } = await supabase
    .from("visitors")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!visitor) {
    // 初回ログイン → ニックネーム設定へ
    const setupUrl = new URL("/setup/nickname", origin);
    setupUrl.searchParams.set("next", next);
    return NextResponse.redirect(setupUrl);
  }

  // visitorsレコードあり → もとのURLへ
  return NextResponse.redirect(new URL(next, origin));
}
