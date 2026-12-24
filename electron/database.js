const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');

const defaultSettings = {
  country: 'Honduras',
  engineerName: '',
  companyName: '',
  phone: '',
  email: '',
  defaultCurrency: 'HNL',
  usdToHnl: '',
  theme: 'dark'
};

function getDatabasePath() {
  return path.join(app.getPath('userData'), 'solardesk-data.json');
}

function normalizeData(data) {
  if (!data || !Array.isArray(data.projects) || !Array.isArray(data.quotes)) {
    throw new Error('Los datos deben incluir listas válidas de proyectos y cotizaciones.');
  }
  if (data.feedback !== undefined && !Array.isArray(data.feedback)) {
    throw new Error('El registro de opiniones debe ser una lista válida.');
  }
  if (data.settings !== undefined && (!data.settings || typeof data.settings !== 'object' || Array.isArray(data.settings))) {
    throw new Error('Los ajustes del perfil tienen un formato inválido.');
  }
  const settings = { ...defaultSettings, ...data.settings };
  if (!['HNL', 'USD'].includes(settings.defaultCurrency)) settings.defaultCurrency = 'HNL';
  if (!['light', 'dark'].includes(settings.theme)) settings.theme = 'dark';
  for (const field of ['engineerName', 'companyName', 'phone', 'email']) {
    if (typeof settings[field] !== 'string') settings[field] = '';
  }
  if (typeof settings.usdToHnl !== 'string' && typeof settings.usdToHnl !== 'number') {
    settings.usdToHnl = '';
  }
  return { projects: data.projects, quotes: data.quotes, feedback: data.feedback || [], settings };
}

function loadData() {
  const filePath = getDatabasePath();
  if (!fs.existsSync(filePath)) return { projects: [], quotes: [] };
  try {
    return normalizeData(JSON.parse(fs.readFileSync(filePath, 'utf8')));
  } catch (error) {
    throw new Error(`No se pudieron leer los datos locales: ${error.message}`);
  }
}

function saveData(data, destination = getDatabasePath()) {
  const safeData = normalizeData(data);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const temporaryPath = `${destination}.tmp`;
  fs.writeFileSync(temporaryPath, JSON.stringify(safeData, null, 2), 'utf8');
  fs.renameSync(temporaryPath, destination);
  return { saved: true };
}

module.exports = { loadData, saveData };