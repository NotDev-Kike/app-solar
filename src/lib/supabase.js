import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true
    }
  })
  : null;

function mapProject(row) {
  return {
    ...(row.extra || {}),
    id: row.id,
    name: row.name,
    client: row.client,
    location: row.location,
    capacity: Number(row.capacity),
    status: row.status,
    startDate: row.start_date || '',
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function mapQuote(row) {
  return {
    ...(row.extra || {}),
    id: row.id,
    client: row.client,
    createdAt: row.created_at,
    monthlyKwh: Number(row.monthly_kwh),
    rate: Number(row.rate),
    hasTariff: row.has_tariff,
    panelWatt: Number(row.panel_watt),
    panelCount: row.panel_count,
    capacity: Number(row.capacity),
    monthlyProduction: Number(row.monthly_production),
    monthlySavings: Number(row.monthly_savings),
    panelCost: Number(row.panel_cost),
    installationCost: Number(row.installation_cost),
    otherCosts: Number(row.other_costs),
    total: Number(row.total),
    currency: row.currency,
    exchangeRate: row.exchange_rate === null ? null : Number(row.exchange_rate),
    status: row.status
  };
}

function mapFeedback(row) {
  return {
    ...(row.extra || {}),
    id: row.id,
    createdAt: row.created_at,
    category: row.category,
    title: row.title,
    description: row.description,
    status: row.status
  };
}

function mapSettings(row) {
  if (!row) return null;
  return {
    ...(row.extra || {}),
    country: row.country,
    engineerName: row.engineer_name,
    companyName: row.company_name,
    phone: row.phone,
    email: row.email,
    defaultCurrency: row.default_currency,
    usdToHnl: row.usd_to_hnl === null ? '' : String(row.usd_to_hnl),
    theme: row.theme
  };
}

export async function loadCloudData(userId) {
  const results = await Promise.all([
    supabase.from('solardesk_projects').select('*').eq('user_id', userId),
    supabase.from('solardesk_quotes').select('*').eq('user_id', userId),
    supabase.from('solardesk_feedback').select('*').eq('user_id', userId),
    supabase.from('solardesk_settings').select('*').eq('user_id', userId).maybeSingle()
  ]);
  const [projects, quotes, feedback, settings] = results;
  for (const result of results) {
    if (result.error) throw result.error;
  }

  if (!projects.data.length && !quotes.data.length && !feedback.data.length && !settings.data) return null;
  return {
    projects: projects.data.map(mapProject),
    quotes: quotes.data.map(mapQuote),
    feedback: feedback.data.map(mapFeedback),
    settings: mapSettings(settings.data)
  };
}

export async function saveCloudData(userId, data) {
  const { error } = await supabase.rpc('save_solardesk_data', {
    p_projects: data.projects,
    p_quotes: data.quotes,
    p_feedback: data.feedback,
    p_settings: data.settings
  });

  if (error) throw error;
  return { saved: true };
}
