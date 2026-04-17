import { createClient } from "@supabase/supabase-js";

/**
 * サービスロールを使う管理者用クライアント。
 * RLSをバイパスするため、サーバーサイドのみで使用すること。
 * SUPABASE_SERVICE_ROLE_KEY は絶対にクライアントに露出させないこと。
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
