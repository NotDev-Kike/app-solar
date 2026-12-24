const paths = {
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
  document: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
  bolt: <path d="m13 2-3 8H5l6 12 3-8h5L13 2z" />,
  settings: <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.62l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.9 7.9 0 0 0-1.62-.93l-.36-2.54a.5.5 0 0 0-.5-.41h-3.84a.5.5 0 0 0-.5.41L9.19 5.35a7.9 7.9 0 0 0-1.62.93l-2.39-.96a.5.5 0 0 0-.6.22L2.66 8.86a.5.5 0 0 0 .12.62l2.03 1.58a8.4 8.4 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.62l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.49.38 1.03.69 1.62.93l.36 2.54a.5.5 0 0 0 .5.41h3.84a.5.5 0 0 0 .5-.41l.36-2.54c.59-.24 1.13-.55 1.62-.93l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.62l-2.03-1.58zM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" fill="currentColor" fillRule="evenodd" stroke="none" />,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /><path d="M8 7h8M8 11h7" /></>,
  convert: <><path d="M4 7h16l-4-4m4 4-4 4" /><path d="M20 17H4l4 4m-4-4 4-4" /></>,
  message: <><path d="M21 11.5a8.5 8.5 0 0 1-12.2 7.7L3 21l1.8-5.2A8.5 8.5 0 1 1 21 11.5Z" /><path d="M8 11h8m-8 4h5" /></>,
  moon: <path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.5 8.5 0 1 0 20.9 13z" />,
  arrowRight: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  chevron: <path d="m9 18 6-6-6-6" />,
  check: <path d="m5 12 4 4L19 6" />,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></>,
  upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></>,
  alert: <><path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4m0 4h.01" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" /><path d="m9 12 2 2 4-4" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4z" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></>,
  close: <><path d="m18 6-12 12M6 6l12 12" /></>
};

export function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.grid}</svg>;
}

const navigation = [
  { id: 'dashboard', label: 'Resumen', icon: 'grid' },
  { id: 'projects', label: 'Proyectos', icon: 'briefcase' },
  { id: 'quotes', label: 'Cotizaciones', icon: 'document' }
];

const tools = [
  { id: 'solar', label: 'Diseño solar', icon: 'sun' },
  { id: 'electrical', label: 'Cálculo eléctrico', icon: 'bolt' },
  { id: 'conversions', label: 'Conversiones', icon: 'convert' },
  { id: 'feedback', label: 'Opiniones', icon: 'message' },
  { id: 'help', label: 'Ayuda', icon: 'book' }
];

export default function Sidebar({ activePage, onNavigate, settings, storageMode = 'local' }) {
  const displayName = settings.companyName.trim() || settings.engineerName.trim() || 'Ingeniería';
  const subtitle = settings.engineerName.trim() && settings.companyName.trim()
    ? settings.engineerName
    : 'Honduras · Perfil personal';
  const nameParts = displayName.split(/\s+/).filter(Boolean);
  const initials = nameParts.length === 1
    ? nameParts[0].slice(0, 2).toUpperCase()
    : nameParts.slice(0, 2).map((part) => part[0].toUpperCase()).join('');
  return (
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Icon name="sun" size={21} strokeWidth={2.1} /></span><span>solar<span>desk</span></span></div>
      <div className="workspace-label">ESPACIO DE TRABAJO</div>
      <nav className="nav-list" aria-label="Navegación principal">
        {navigation.map((item) => <button key={item.id} className={`nav-item ${activePage === item.id ? 'active' : ''}`} onClick={() => onNavigate(item.id)}><Icon name={item.icon} size={19} /><span>{item.label}</span></button>)}
      </nav>
      <div className="workspace-label tools-label">HERRAMIENTAS</div>
      <nav className="nav-list" aria-label="Herramientas">
        {tools.map((item) => <button key={item.id} className={`nav-item ${activePage === item.id ? 'active' : ''}`} onClick={() => onNavigate(item.id)}><Icon name={item.icon} size={19} /><span>{item.label}</span></button>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="offline-card"><span className="online-dot" /><div><strong>{storageMode === 'cloud' ? 'Cuenta protegida' : 'Modo local'}</strong><small>{storageMode === 'cloud' ? 'Base de datos en la nube' : 'Solo en este dispositivo'}</small></div></div>
        <div className="user-card"><span className="user-avatar">{initials}</span><span><strong>{displayName}</strong><small>{subtitle}</small></span><button className={`user-settings-button ${activePage === 'settings' ? 'active' : ''}`} type="button" title="Ajustes" aria-label="Abrir ajustes" aria-current={activePage === 'settings' ? 'page' : undefined} onClick={() => onNavigate('settings')}><Icon name="settings" size={19} /></button></div>
        <div className="sidebar-version"><span>SolarDesk v1.0</span><span className="sidebar-author"> · © Enrique</span></div>
      </div>
    </aside>
  );
}