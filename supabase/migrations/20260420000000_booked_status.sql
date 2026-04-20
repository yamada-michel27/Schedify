-- slots.status に 'booked' を追加し、予約済みスロットを visitor から見えるようにする

-- 1. CHECK 制約を更新（'booked' を追加）
ALTER TABLE public.slots
  DROP CONSTRAINT IF EXISTS slots_status_check;

ALTER TABLE public.slots
  ADD CONSTRAINT slots_status_check
  CHECK (status IN ('available', 'unavailable', 'booked'));

-- 2. slots_select RLS: visitor は available + booked を閲覧可
DROP POLICY IF EXISTS "slots_select" ON public.slots;

CREATE POLICY "slots_select"
  ON public.slots FOR SELECT
  USING (status IN ('available', 'booked') OR auth.uid() = owner_id);

-- 3. 予約作成トリガー: status を 'booked' にセット（'unavailable' から変更）
CREATE OR REPLACE FUNCTION public.handle_new_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.slots SET status = 'booked' WHERE id = NEW.slot_id;
  RETURN NEW;
END;
$$;
