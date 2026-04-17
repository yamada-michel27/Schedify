-- =============================================
-- handle_new_user トリガーを削除
-- （オーナー判定はアプリ側で行うため）
-- =============================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- =============================================
-- visitorsテーブル（予約者プロフィール）
-- =============================================

CREATE TABLE public.visitors (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname   TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;

-- 自分のプロフィールのみ操作可
CREATE POLICY "visitors_select"
  ON public.visitors FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "visitors_insert"
  ON public.visitors FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "visitors_update"
  ON public.visitors FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- =============================================
-- bookingsテーブルに visitor_id を追加
-- =============================================

ALTER TABLE public.bookings
  ADD COLUMN visitor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- =============================================
-- bookings_insert RLS を更新
-- 認証済み + 自分のvisitor_idで挿入 + visitorsレコードあり + スロットがavailable
-- =============================================

DROP POLICY "bookings_insert" ON public.bookings;

CREATE POLICY "bookings_insert"
  ON public.bookings FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND visitor_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.visitors WHERE id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.slots WHERE id = slot_id AND status = 'available'
    )
  );
