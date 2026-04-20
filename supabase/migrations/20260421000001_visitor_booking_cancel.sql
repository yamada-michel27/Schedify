-- visitor が自分の予約を削除できるポリシーを追加
CREATE POLICY "bookings_delete_visitor"
  ON public.bookings FOR DELETE
  USING (visitor_id = auth.uid());
