import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (!code) {
    return NextResponse.redirect(new URL("/auth/login?error=missing_code", request.url));
  }

  // セッションCookieをリダイレクトレスポンスに乗せるため、一時配列で受け取る
  const cookiesToSet: { name: string; value: string; options: CookieOptions }[] = [];

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookies) {
          cookiesToSet.push(...cookies);
        },
      },
    },
  );

  const {
    data: { user },
    error,
  } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !user) {
    console.error("[callback] exchangeCodeForSession error:", error?.message);
    return NextResponse.redirect(new URL("/auth/login?error=auth_failed", request.url));
  }

  console.log("[callback] user.email:", user.email);

  console.log("[callback] cookiesToSet count:", cookiesToSet.length, cookiesToSet.map(c => c.name));

  // Cookieをセットしたリダイレクトレスポンスを返すヘルパー
  function redirectWithCookies(url: URL) {
    const res = NextResponse.redirect(url);
    for (const { name, value, options } of cookiesToSet) {
      res.cookies.set(name, value, options);
    }
    console.log("[callback] response cookies:", res.cookies.getAll().map(c => c.name));
    return res;
  }

  const admin = createAdminClient();
  const ownerEmail = process.env.OWNER_GOOGLE_EMAIL;

  const isOwnerByEmail = ownerEmail && user.email === ownerEmail;
  const { data: existingOwner } = await admin
    .from("owners")
    .select("id")
    .eq("id", user.id)
    .single();

  console.log("[callback] isOwnerByEmail:", isOwnerByEmail, "existingOwner:", !!existingOwner);

  if (isOwnerByEmail || existingOwner) {
    if (!existingOwner) {
      const name =
        (user.user_metadata?.full_name as string | undefined) ??
        user.email!.split("@")[0];

      const { error: insertError } = await admin.from("owners").insert({ id: user.id, name });
      console.error("[callback] owners insert error:", insertError?.message ?? "none");

      const today = new Date();
      const end = new Date(today);
      end.setDate(end.getDate() + 13 * 7 - 1);

      const { error: rpcError } = await admin.rpc("generate_slots", {
        p_owner_id: user.id,
        p_start: today.toISOString().split("T")[0],
        p_end: end.toISOString().split("T")[0],
      });
      console.error("[callback] generate_slots error:", rpcError?.message ?? "none");
    }

    return redirectWithCookies(new URL("/dashboard", origin));
  }

  // ===== 予約者の場合 =====
  const { data: visitor } = await supabase
    .from("visitors")
    .select("id")
    .eq("id", user.id)
    .single();

  const { data: owner } = await admin
    .from("owners")
    .select("public_id")
    .limit(1)
    .single();

  const bookUrl = owner ? `/book/${owner.public_id}` : "/";
  const visitorNext = next.startsWith("/book/") ? next : bookUrl;

  console.log("[callback] visitor:", !!visitor, "bookUrl:", bookUrl, "visitorNext:", visitorNext);

  if (!visitor) {
    const setupUrl = new URL("/setup/nickname", origin);
    setupUrl.searchParams.set("next", visitorNext);
    return redirectWithCookies(setupUrl);
  }

  return redirectWithCookies(new URL(visitorNext, origin));
}
