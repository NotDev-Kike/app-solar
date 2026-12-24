import { useEffect, useMemo, useState } from 'react';
import Sidebar, { Icon } from './components/Sidebar.jsx';
import ProjectTracker from './components/ProjectTracker.jsx';
import QuoteBuilder from './components/QuoteBuilder.jsx';
import SolarCalculator from './components/SolarCalculator.jsx';
import ElectricalCalc from './components/ElectricalCalc.jsx';
import ConversionPage from './components/ConversionPage.jsx';
import FeedbackPage from './components/FeedbackPage.jsx';
import SettingsPage from './components/SettingsPage.jsx';
import HelpPage from './components/HelpPage.jsx';
import { EmptyState, StatusBadge, formatDate } from './components/shared.jsx';
import { formatCurrency, formatQuoteTotals } from './utils/currency.js';

const initialSettings = {
  country: 'Honduras',
  engineerName: '',
  companyName: '',
  phone: '',
  email: '',
  defaultCurrency: 'HNL',
  usdToHnl: '',
  theme: 'dark'
};
const initialData = { projects: [], quotes: [], feedback: [], settings: initialSettings };
const storageKey = 'solardesk-data';

function normalizeAppData(data) {
  if (!data || !Array.isArray(data.projects) || !Array.isArray(data.quotes)) {
    throw new Error('Los datos locales no tienen un formato válido. Restaura un respaldo.');
  }
  if (data.feedback !== undefined && !Array.isArray(data.feedback)) {
    throw new Error('El registro de opiniones tiene un formato inválido. Restaura un respaldo válido.');
  }
  if (data.settings !== undefined && (!data.settings || typeof data.settings !== 'object' || Array.isArray(data.settings))) {
    throw new Error('Los ajustes del perfil tienen un formato inválido.');
  }
  const settings = { ...initialSettings, ...data.settings };
  if (!['HNL', 'USD'].includes(settings.defaultCurrency)) settings.defaultCurrency = 'HNL';
  if (!['light', 'dark'].includes(settings.theme)) settings.theme = 'dark';
  for (const field of ['engineerName', 'companyName', 'phone', 'email']) {
    if (typeof settings[field] !== 'string') settings[field] = '';
  }
  if (typeof settings.usdToHnl !== 'string' && typeof settings.usdToHnl !== 'number') settings.usdToHnl = '';
  return {
    ...data,
    projects: data.projects,
    quotes: data.quotes,
    feedback: data.feedback || [],
    settings
  };
}

async function loadSavedData() {
  if (window.solarDesk) return normalizeAppData(await window.solarDesk.loadData());
  const stored = localStorage.getItem(storageKey);
  if (!stored) return initialData;
  return normalizeAppData(JSON.parse(stored));
}

async function saveData(data) {
  const normalizedData = normalizeAppData(data);
  if (window.solarDesk) return window.solarDesk.saveData(normalizedData);
  localStorage.setItem(storageKey, JSON.stringify(normalizedData));
  return { saved: true };
}

function exportBackupInBrowser(data) {
  const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `solardesk-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { canceled: false };
}

function exportFeedbackInBrowser(feedback) {
  const file = new Blob([JSON.stringify({ application: 'SolarDesk', exportedAt: new Date().toISOString(), feedback }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `solardesk-opiniones-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { canceled: false };
}

function importBackupInBrowser() {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return resolve({ canceled: true });
      try {
        const data = normalizeAppData(JSON.parse(await file.text()));
        localStorage.setItem(storageKey, JSON.stringify(data));
        resolve({ canceled: false, data });
      } catch (importError) {
        reject(importError);
      }
    };
    input.click();
  });
}

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [data, setData] = useState(initialData);
  const [isReady, setIsReady] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadSavedData()
      .then((savedData) => {
        setData(savedData);
        setCanPersist(true);
      })
      .catch((loadError) => setError(`No se pudieron cargar tus datos. ${loadError.message}`))
      .finally(() => setIsReady(true));
  }, []);

  useEffect(() => {
    if (!isReady || !canPersist) return;
    saveData(data)
      .then(() => setError(''))
      .catch((saveError) => setError(`No se pudieron guardar los cambios. ${saveError.message}`));
  }, [data, isReady, canPersist]);

  useEffect(() => {
    if (!message) return undefined;
    const timeoutId = window.setTimeout(() => setMessage(''), 3600);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  const stats = useMemo(() => {
    const active = data.projects.filter((project) => project.status !== 'Completado').length;
    const completed = data.projects.filter((project) => project.status === 'Completado').length;
    const installed = data.projects
      .filter((project) => project.status === 'Completado')
      .reduce((sum, project) => sum + Number(project.capacity || 0), 0);
    return { active, completed, installed };
  }, [data]);

  const updateProjects = (projects) => setData((current) => ({ ...current, projects }));
  const updateSettings = (settings) => setData((current) => ({ ...current, settings }));
  const addFeedback = (entry) => setData((current) => ({ ...current, feedback: [entry, ...current.feedback] }));
  const updateFeedbackStatus = (id, status) => setData((current) => ({
    ...current,
    feedback: current.feedback.map((entry) => entry.id === id ? { ...entry, status } : entry)
  }));
  const deleteFeedback = (id) => setData((current) => ({
    ...current,
    feedback: current.feedback.filter((entry) => entry.id !== id)
  }));
  const toggleTheme = () => setData((current) => ({
    ...current,
    settings: { ...current.settings, theme: current.settings.theme === 'dark' ? 'light' : 'dark' }
  }));
  const saveQuote = (quote) => {
    setData((current) => ({ ...current, quotes: [quote, ...current.quotes] }));
    setMessage('Cotización guardada correctamente.');
  };

  async function exportBackup() {
    try {
      const result = window.solarDesk
        ? await window.solarDesk.exportBackup(data)
        : exportBackupInBrowser(data);
      if (!result.canceled) setMessage('Respaldo exportado correctamente.');
    } catch (backupError) {
      setError(`No se pudo exportar el respaldo. ${backupError.message}`);
    }
  }

  async function importBackup() {
    if (!window.confirm('Restaurar un respaldo reemplazará los proyectos, cotizaciones y ajustes actuales. ¿Deseas continuar?')) return;
    try {
      const result = window.solarDesk
        ? await window.solarDesk.importBackup()
        : await importBackupInBrowser();
      if (!result.canceled) {
        setData(result.data);
        setCanPersist(true);
        setMessage('Respaldo restaurado. Los datos anteriores fueron reemplazados.');
      }
    } catch (backupError) {
      setError(`No se pudo importar el respaldo. ${backupError.message}`);
    }
  }

  async function exportFeedback() {
    if (!data.feedback.length) {
      setMessage('Todavía no hay opiniones que exportar.');
      return;
    }
    try {
      const result = window.solarDesk
        ? await window.solarDesk.exportFeedback(data.feedback)
        : exportFeedbackInBrowser(data.feedback);
      if (!result.canceled) setMessage('Registro de opiniones exportado correctamente.');
    } catch (exportError) {
      setError(`No se pudo exportar el registro de opiniones. ${exportError.message}`);
    }
  }

  const pageNames = {
    dashboard: 'Resumen',
    projects: 'Proyectos',
    quotes: 'Cotizaciones',
    solar: 'Diseño solar',
    electrical: 'Cálculo eléctrico',
    conversions: 'Conversiones',
    feedback: 'Opiniones',
    settings: 'Ajustes',
    help: 'Ayuda'
  };

  return (
    <div className="app-shell" data-theme={data.settings.theme}>
      <Sidebar activePage={activePage} onNavigate={setActivePage} settings={data.settings} />
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>SolarDesk</span><span className="crumb-divider">/</span><strong>{pageNames[activePage]}</strong></div>
          <div className="topbar-right">
            <span className="save-state"><span className={`save-dot ${error ? 'is-error' : ''}`} />{error ? 'Error de guardado' : 'Guardado local'}</span>
            <button className="theme-toggle" type="button" onClick={toggleTheme} disabled={!isReady} aria-label={data.settings.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo noche'} title={data.settings.theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo noche'}><Icon name={data.settings.theme === 'dark' ? 'sun' : 'moon'} size={16} /><span>{data.settings.theme === 'dark' ? 'Modo claro' : 'Modo noche'}</span></button>
            <button className="avatar" title="Abrir ajustes" onClick={() => setActivePage('settings')}>{getInitials(data.settings.engineerName || data.settings.companyName || 'Ingeniería')}</button>
          </div>
        </header>

        <div className="page-content">
          {error && <div className="alert alert-error"><Icon name="alert" size={17} />{error}</div>}
          {!isReady ? (
            <div className="loading-card"><span className="spinner" /> Cargando tus datos...</div>
          ) : (
            <>
              {activePage === 'dashboard' && <Dashboard data={data} stats={stats} onNavigate={setActivePage} onExport={exportBackup} onImport={importBackup} />}
              {activePage === 'projects' && <ProjectTracker projects={data.projects} onChange={updateProjects} onNotify={setMessage} />}
              {activePage === 'quotes' && <QuoteBuilder onSave={saveQuote} quotes={data.quotes} currency={formatCurrency} defaultCurrency={data.settings.defaultCurrency} settings={data.settings} />}
              {activePage === 'solar' && <SolarCalculator />}
              {activePage === 'electrical' && <ElectricalCalc />}
              {activePage === 'conversions' && <ConversionPage settings={data.settings} onUpdateSettings={updateSettings} onNotify={setMessage} />}
              {activePage === 'feedback' && <FeedbackPage feedback={data.feedback} onAdd={addFeedback} onUpdateStatus={updateFeedbackStatus} onDelete={deleteFeedback} onExport={exportFeedback} onNotify={setMessage} />}
              {activePage === 'settings' && <SettingsPage settings={data.settings} onSave={updateSettings} onNotify={setMessage} onExport={exportBackup} onImport={importBackup} />}
              {activePage === 'help' && <HelpPage />}
            </>
          )}
        </div>
      </main>
      {message && <div className="toast"><Icon name="check" size={17} />{message}</div>}
    </div>
  );
}

function Dashboard({ data, stats, onNavigate, onExport, onImport }) {
  const recentProjects = [...data.projects].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).slice(0, 5);
  const greeting = new Intl.DateTimeFormat('es-HN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">{greeting}</p>
          <h1>Tu centro de operaciones solares</h1>
          <p className="lead">Organiza proyectos, prepara cotizaciones y consulta tus cálculos en un solo lugar.</p>
        </div>
        <div className="backup-actions"><button className="button button-secondary" onClick={onImport}><Icon name="upload" size={17} />Restaurar respaldo</button><button className="button button-secondary" onClick={onExport}><Icon name="download" size={17} />Respaldar datos</button></div>
      </section>

      <section className="stats-grid">
        <StatCard label="Proyectos activos" value={stats.active} detail="En seguimiento" icon="briefcase" tone="green" />
        <StatCard label="Cotizaciones" value={data.quotes.length} detail={formatQuoteTotals(data.quotes)} icon="document" tone="blue" />
        <StatCard label="Instalaciones listas" value={stats.completed} detail={`${stats.installed.toFixed(1)} kWp completados`} icon="sun" tone="amber" />
        <StatCard label="Capacidad instalada" value={`${stats.installed.toFixed(1)} kWp`} detail="Proyectos completados" icon="bolt" tone="violet" />
      </section>

      <section className="dashboard-grid">
        <div className="panel recent-panel">
          <div className="panel-heading">
            <div><h2>Proyectos recientes</h2><p>El estado actual de tu trabajo</p></div>
            <button className="text-button" onClick={() => onNavigate('projects')}>Ver proyectos <Icon name="arrowRight" size={15} /></button>
          </div>
          {recentProjects.length === 0 ? (
            <EmptyState icon="briefcase" title="Aún no tienes proyectos" text="Agrega tu primer cliente para empezar a organizar instalaciones." action="Crear proyecto" onClick={() => onNavigate('projects')} />
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>CLIENTE / PROYECTO</th><th>ETAPA</th><th>CAPACIDAD</th><th>FECHA</th></tr></thead>
                <tbody>{recentProjects.map((project) => <tr key={project.id}>
                  <td><div className="client-cell"><span className="client-avatar">{(project.client || '?').slice(0, 1).toUpperCase()}</span><span><strong>{project.client}</strong><small>{project.name}</small></span></div></td>
                  <td><StatusBadge status={project.status} /></td>
                  <td>{Number(project.capacity || 0).toFixed(1)} kWp</td>
                  <td>{formatDate(project.updatedAt || project.createdAt)}</td>
                </tr>)}</tbody>
              </table>
            </div>
          )}
        </div>
        <div className="panel quick-panel">
          <div className="panel-heading"><div><h2>Herramientas rápidas</h2><p>Accesos para tu día a día</p></div></div>
          <div className="quick-list">
            <QuickLink icon="document" title="Nueva cotización" detail="Calcula el costo de un sistema" onClick={() => onNavigate('quotes')} />
            <QuickLink icon="sun" title="Dimensionar sistema" detail="Paneles y producción estimada" onClick={() => onNavigate('solar')} />
            <QuickLink icon="bolt" title="Cálculo eléctrico" detail="Corriente y caída de tensión" onClick={() => onNavigate('electrical')} />
          </div>
          <div className="tip-card"><span className="tip-icon"><Icon name="shield" size={17} /></span><div><strong>Trabaja con respaldo</strong><p>Tus datos se guardan en este equipo. Exporta un respaldo regularmente.</p></div></div>
        </div>
      </section>
      <p className="dashboard-footnote"><Icon name="lock" size={14} /> Tus proyectos y cotizaciones se guardan localmente en este dispositivo.</p>
    </div>
  );
}

function StatCard({ label, value, detail, icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon name={icon} size={19} /></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;
}

function QuickLink({ icon, title, detail, onClick }) {
  return <button className="quick-link" onClick={onClick}><span className="quick-icon"><Icon name={icon} size={18} /></span><span className="quick-copy"><strong>{title}</strong><small>{detail}</small></span><Icon name="chevron" size={16} /></button>;
}

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'HN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('');
}

export default App;