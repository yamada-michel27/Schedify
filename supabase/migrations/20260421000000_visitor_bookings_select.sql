-- visitor が自分の予約を閲覧できるポリシーを追加
CREATE POLICY "bookings_select_visitor"
  ON public.bookings FOR SELECT
  USING (visitor_id = auth.uid());
