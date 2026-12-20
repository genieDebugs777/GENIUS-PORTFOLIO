-- Allow the trusted enquiry Edge Function to save messages.
-- Public visitors retain no direct INSERT permission.

GRANT INSERT ON TABLE public.enquiries TO service_role;