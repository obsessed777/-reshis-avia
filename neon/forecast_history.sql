-- Provision the reshis_app login separately and keep its password in the hosting secret store.
create schema if not exists app_private;
revoke all on schema app_private from public;

create table if not exists app_private.forecast_history (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  created_at timestamptz not null default now(),
  snapshot jsonb not null
);
create index if not exists forecast_history_user_id_created_at_id_idx
  on app_private.forecast_history (user_id, created_at desc, id desc);

grant usage on schema app_private to reshis_app;
grant select, insert on app_private.forecast_history to reshis_app;
