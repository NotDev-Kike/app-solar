do $$
begin
  if to_regclass('public.solardesk_user_data') is null then
    return;
  end if;

  insert into public.solardesk_projects (
    user_id, id, name, client, location, capacity, status, start_date, notes,
    created_at, updated_at, extra
  )
  select
    legacy.user_id,
    item->>'id',
    coalesce(item->>'name', ''),
    coalesce(item->>'client', ''),
    coalesce(item->>'location', ''),
    coalesce(nullif(item->>'capacity', '')::numeric, 0),
    coalesce(item->>'status', 'Nueva consulta'),
    nullif(item->>'startDate', '')::date,
    coalesce(item->>'notes', ''),
    coalesce(nullif(item->>'createdAt', '')::timestamptz, now()),
    coalesce(nullif(item->>'updatedAt', '')::timestamptz, now()),
    item - array['id', 'name', 'client', 'location', 'capacity', 'status', 'startDate', 'notes', 'createdAt', 'updatedAt']
  from public.solardesk_user_data as legacy
  cross join lateral jsonb_array_elements(
    case when jsonb_typeof(legacy.data->'projects') = 'array' then legacy.data->'projects' else '[]'::jsonb end
  ) as projects(item)
  where nullif(item->>'id', '') is not null
  on conflict (user_id, id) do nothing;

  insert into public.solardesk_quotes (
    user_id, id, client, created_at, monthly_kwh, rate, has_tariff, panel_watt,
    panel_count, capacity, monthly_production, monthly_savings, panel_cost,
    installation_cost, other_costs, total, currency, exchange_rate, status, extra
  )
  select
    legacy.user_id,
    item->>'id',
    coalesce(item->>'client', ''),
    coalesce(nullif(item->>'createdAt', '')::timestamptz, now()),
    coalesce(nullif(item->>'monthlyKwh', '')::numeric, 0),
    coalesce(nullif(item->>'rate', '')::numeric, 0),
    coalesce(nullif(item->>'hasTariff', '')::boolean, false),
    coalesce(nullif(item->>'panelWatt', '')::numeric, 550),
    coalesce(nullif(item->>'panelCount', '')::integer, 0),
    coalesce(nullif(item->>'capacity', '')::numeric, 0),
    coalesce(nullif(item->>'monthlyProduction', '')::numeric, 0),
    coalesce(nullif(item->>'monthlySavings', '')::numeric, 0),
    coalesce(nullif(item->>'panelCost', '')::numeric, 0),
    coalesce(nullif(item->>'installationCost', '')::numeric, 0),
    coalesce(nullif(item->>'otherCosts', '')::numeric, 0),
    coalesce(nullif(item->>'total', '')::numeric, 0),
    case when item->>'currency' in ('HNL', 'USD') then item->>'currency' else 'HNL' end,
    nullif(item->>'exchangeRate', '')::numeric,
    coalesce(item->>'status', 'Borrador'),
    item - array['id', 'client', 'createdAt', 'monthlyKwh', 'rate', 'hasTariff', 'panelWatt', 'panelCount', 'capacity', 'monthlyProduction', 'monthlySavings', 'panelCost', 'installationCost', 'otherCosts', 'total', 'currency', 'exchangeRate', 'status']
  from public.solardesk_user_data as legacy
  cross join lateral jsonb_array_elements(
    case when jsonb_typeof(legacy.data->'quotes') = 'array' then legacy.data->'quotes' else '[]'::jsonb end
  ) as quotes(item)
  where nullif(item->>'id', '') is not null
  on conflict (user_id, id) do nothing;

  insert into public.solardesk_feedback (
    user_id, id, created_at, category, title, description, status, extra
  )
  select
    legacy.user_id,
    item->>'id',
    coalesce(nullif(item->>'createdAt', '')::timestamptz, now()),
    coalesce(item->>'category', 'Opinión'),
    coalesce(item->>'title', ''),
    coalesce(item->>'description', ''),
    coalesce(item->>'status', 'Pendiente'),
    item - array['id', 'createdAt', 'category', 'title', 'description', 'status']
  from public.solardesk_user_data as legacy
  cross join lateral jsonb_array_elements(
    case when jsonb_typeof(legacy.data->'feedback') = 'array' then legacy.data->'feedback' else '[]'::jsonb end
  ) as feedback(item)
  where nullif(item->>'id', '') is not null
  on conflict (user_id, id) do nothing;

  insert into public.solardesk_settings (
    user_id, country, engineer_name, company_name, phone, email,
    default_currency, usd_to_hnl, theme, updated_at, extra
  )
  select
    legacy.user_id,
    coalesce(nullif(settings.value->>'country', ''), 'Honduras'),
    coalesce(settings.value->>'engineerName', ''),
    coalesce(settings.value->>'companyName', ''),
    coalesce(settings.value->>'phone', ''),
    coalesce(settings.value->>'email', ''),
    case when settings.value->>'defaultCurrency' in ('HNL', 'USD') then settings.value->>'defaultCurrency' else 'HNL' end,
    nullif(settings.value->>'usdToHnl', '')::numeric,
    case when settings.value->>'theme' in ('light', 'dark') then settings.value->>'theme' else 'dark' end,
    now(),
    settings.value - array['country', 'engineerName', 'companyName', 'phone', 'email', 'defaultCurrency', 'usdToHnl', 'theme']
  from public.solardesk_user_data as legacy
  cross join lateral (
    select legacy.data->'settings' as value
    where jsonb_typeof(legacy.data->'settings') = 'object'
  ) as settings
  on conflict (user_id) do nothing;
end;
$$;

comment on table public.solardesk_user_data is
  'Legacy backup of the original SolarDesk JSON store. New app versions use the sectioned solardesk_* tables.';
