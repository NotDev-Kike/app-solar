import { Icon } from './Sidebar.jsx';

export function EmptyState({ icon, title, text, action, onClick }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} size={23} /></span><strong>{title}</strong><p>{text}</p>{action && <button className="button button-primary button-small" onClick={onClick}>{action}</button>}</div>;
}

export function StatusBadge({ status }) {
  const className = status === 'Completado' ? 'status-complete' : status === 'En instalación' ? 'status-install' : status === 'En diseño' ? 'status-design' : 'status-quote';
  return <span className={`status-badge ${className}`}><span />{status || 'Nueva consulta'}</span>;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const parsed = new Date(`${dateString.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat('es-HN', { day: '2-digit', month: 'short', year: 'numeric' }).format(parsed);
}
