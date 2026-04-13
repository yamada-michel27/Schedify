-- =============================================
-- テーブル定義
-- =============================================

-- owners: auth.users と 1:1 で紐づくオーナープロフィール
-- 予約ページのURLに使う public_id をここで管理する
CREATE TABLE IF NOT EXISTS public.owners (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL DEFAULT '',
  -- 予約者に共有するURL用ID（例: /book/abc123-...）
  public_id  TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- slots: オーナーが管理する1時間単位のスロット
-- date + hour の組み合わせはオーナーごとに一意
CREATE TABLE IF NOT EXISTS public.slots (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id   UUID NOT NULL REFERENCES public.owners(id) ON DELETE CASCADE,
  date       DATE NOT NULL,
  hour       SMALLINT NOT NULL CHECK (hour BETWEEN 0 AND 23),
  -- available: 公開中 / unavailable: 非公開
  status     TEXT NOT NULL DEFAULT 'unavailable'
               CHECK (status IN ('available', 'unavailable')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (owner_id, date, hour)
);

-- bookings: 予約者がスロットを予約したレコード
-- 予約者の個人情報は保持しない（要件: 予約者の名前・内容は公開しない）
CREATE TABLE IF NOT EXISTS public.bookings (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id    UUID NOT NULL REFERENCES public.slots(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =============================================
-- Functions & Triggers
-- =============================================

-- 指定期間のスロットを一括生成する関数
-- SECURITY DEFINER でRLSを回避してサーバー側から安全に実行する
CREATE OR REPLACE FUNCTION public.generate_slots(
  p_owner_id UUID,
  p_start    DATE,
  p_end      DATE
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  d DATE := p_start;
  h INT;
BEGIN
  WHILE d <= p_end LOOP
    FOR h IN 0..23 LOOP
      INSERT INTO public.slots (owner_id, date, hour)
      VALUES (p_owner_id, d, h)
      ON CONFLICT (owner_id, date, hour) DO NOTHING;
    END LOOP;
    d := d + 1;
  END LOOP;
END;
$$;

-- auth.users に新規ユーザーが追加されたとき自動実行するトリガー関数
-- ① owners レコードを作成
-- ② 今日から13週分（約3ヶ月）のスロットを一括生成
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.owners (id, name)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data ->> 'name',
      split_part(NEW.email, '@', 1)
    )
  );

  PERFORM public.generate_slots(
    NEW.id,
    CURRENT_DATE,
    (CURRENT_DATE + INTERVAL '13 weeks' - INTERVAL '1 day')::DATE
  );

  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- RLS（Row Level Security）
-- =============================================

ALTER TABLE public.owners   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slots    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- owners
-- 誰でも読める（予約ページで public_id → オーナー名を表示するため）
CREATE POLICY "owners_select"
  ON public.owners FOR SELECT
  USING (true);

-- 自分のプロフィールのみ更新可
CREATE POLICY "owners_update"
  ON public.owners FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- slots
-- available は誰でも読める（予約者向け）、自分のスロットは全ステータス読める（オーナー向け）
CREATE POLICY "slots_select"
  ON public.slots FOR SELECT
  USING (status = 'available' OR auth.uid() = owner_id);

-- 自分のスロットのみ更新可（available ↔ unavailable の切り替え）
CREATE POLICY "slots_update"
  ON public.slots FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- bookings
-- available なスロットに対してのみ予約可（認証不要）
CREATE POLICY "bookings_insert"
  ON public.bookings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.slots
      WHERE id = slot_id
        AND status = 'available'
    )
  );

-- オーナーは自分のスロットへの予約のみ閲覧可
CREATE POLICY "bookings_select"
  ON public.bookings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.slots
      WHERE id = bookings.slot_id
        AND owner_id = auth.uid()
    )
  );
