-- =============================================
-- bookingsテーブルに予約者情報カラムを追加
-- =============================================

-- 既存行がある場合もDEFAULTで移行できるよう一時デフォルトを設定してからDROP
ALTER TABLE public.bookings
  ADD COLUMN name   TEXT NOT NULL DEFAULT '',
  ADD COLUMN notes  TEXT,
  ADD COLUMN medium TEXT CHECK (medium IN ('discord', 'line_call', 'visit'));

-- 新規挿入では必ずnameを渡すため、DEFAULTは不要
ALTER TABLE public.bookings ALTER COLUMN name DROP DEFAULT;

-- =============================================
-- RLS: オーナーが自分のスロットへの予約を削除可能
-- =============================================

CREATE POLICY "bookings_delete"
  ON public.bookings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.slots
      WHERE id = bookings.slot_id
        AND owner_id = auth.uid()
    )
  );

-- =============================================
-- トリガー: 予約作成 → スロットを unavailable に変更
-- =============================================

CREATE OR REPLACE FUNCTION public.handle_new_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.slots SET status = 'unavailable' WHERE id = NEW.slot_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_booking_created
  AFTER INSERT ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_booking();

-- =============================================
-- トリガー: 予約削除 → スロットを available に復元
-- =============================================

CREATE OR REPLACE FUNCTION public.handle_booking_deleted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.slots SET status = 'available' WHERE id = OLD.slot_id;
  RETURN OLD;
END;
$$;

CREATE TRIGGER on_booking_deleted
  AFTER DELETE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_booking_deleted();
