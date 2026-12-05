-- The welcome email: when it was sent, so each family gets it once.
alter table public.parents add column if not exists welcome_sent_at timestamptz;

-- Only the server sets it (the welcome-email function), like the billing fields.
create or replace function public.protect_billing_fields() returns trigger
  language plpgsql as
$$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.plan := old.plan;
    new.trial_started_at := old.trial_started_at;
    new.stripe_customer_id := old.stripe_customer_id;
    new.subscription_status := old.subscription_status;
    new.pilot := old.pilot;
    new.welcome_sent_at := old.welcome_sent_at;
  end if;
  return new;
end
$$;
