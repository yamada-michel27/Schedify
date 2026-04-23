GRANT SELECT, UPDATE ON public.owners TO authenticated;
GRANT SELECT, UPDATE ON public.slots TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.bookings TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.visitors TO authenticated;

GRANT ALL ON public.owners TO service_role;
GRANT ALL ON public.slots TO service_role;
GRANT ALL ON public.bookings TO service_role;
GRANT ALL ON public.visitors TO service_role;
