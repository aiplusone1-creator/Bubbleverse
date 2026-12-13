-- Fresh Supabase projects no longer auto-grant Data API table privileges.
-- The historical migrations assumed the classic default privileges
-- (anon/authenticated/service_role DML, rows governed by RLS).
-- Restore exactly that, respecting every explicit REVOKE in later migrations:
-- ai_generation_settings, ai_request_reservations, order_prices, story_orders,
-- story_order_events and b2b_inquiries stay closed to anon/authenticated;
-- story_save_requests stays closed to everyone except the owner/definer path.

GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.app_config, public.characters, public.examples, public.pages,
     public.profiles, public.showcase_images, public.stories, public.user_roles
  TO anon, authenticated, service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.ai_generation_settings, public.ai_request_reservations,
     public.order_prices, public.story_orders, public.story_order_events,
     public.b2b_inquiries
  TO service_role;
