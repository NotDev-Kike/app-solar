import { useMemo, useState } from 'react';
import { EmptyState } from './shared.jsx';
import { Icon } from './Sidebar.jsx';

const categories = ['Opinión', 'Queja', 'Mejora', 'Falla o error'];
const statuses = ['Pendiente', 'En revisión', 'En desarrollo', 'Implementado', 'No se implementará'];
const emptyForm = { category: 'Mejora', title: '', description: '' };

export default function FeedbackPage({ feedback, storageMode = 'local', onAdd, onUpdateStatus, onDelete, onExport, onNotify }) {
  const [form, setForm] = useState(emptyForm);
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const sortedFeedback = useMemo(() => [...feedback]
    .filter((entry) => categoryFilter === 'Todos' || entry.category === categoryFilter)
    .filter((entry) => statusFilter === 'Todos' || entry.status === statusFilter)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [feedback, categoryFilter, statusFilter]);
  const pendingCount = feedback.filter((entry) => entry.status === 'Pendiente').length;

  function submit(event) {
    event.preventDefault();
    const title = form.title.trim();
    const description = form.description.trim();
    if (!title || !description) {
      onNotify('Escribe un asunto y describe la opinión, queja, mejora o falla.');
      return;
    }
    onAdd({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      category: form.category,
      title,
      description,
      status: 'Pendiente'
    });
    setForm(emptyForm);
    onNotify(storageMode === 'cloud' ? 'Opinión agregada; guardando en la nube...' : 'Opinión guardada en este dispositivo.');
  }

  function remove(entry) {
    if (!window.confirm(`¿Eliminar el registro «${entry.title}»? Esta acción no se puede deshacer.`)) return;
    onDelete(entry.id);
    onNotify('Registro eliminado.');
  }

  return (
    <section className="module-page feedback-page">
      <div className="page-title-row">
        <div><p className="eyebrow">PARTICIPA EN LA MEJORA DEL PROGRAMA</p><h1>Opiniones y mejoras</h1><p className="lead">Registra ideas, quejas y fallas para llevar un historial claro de lo que se debe revisar.</p></div>
        <button className="button button-secondary" type="button" onClick={onExport} disabled={!feedback.length}><Icon name="download" size={16} />Exportar registro</button>
      </div>

      <div className="panel feedback-privacy"><Icon name="lock" size={16} /><p>{storageMode === 'cloud' ? 'Los registros se guardan en la base de datos protegida de tu cuenta.' : 'Los registros se guardan solo en este equipo; no se envían automáticamente.'} Exporta el registro para compartirlo con Enrique. No incluyas contraseñas ni datos confidenciales de clientes.</p></div>

      <form className="panel feedback-form" onSubmit={submit}>
        <div className="panel-heading"><div><h2>Registrar una opinión</h2><p>Cuéntanos qué funciona, qué falla o qué convendría cambiar.</p></div><span className="input-icon"><Icon name="message" size={18} /></span></div>
        <div className="form-grid">
          <label className="field"><span>Tipo de comentario</span><select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="field"><span>Asunto *</span><input required maxLength={100} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Ej. Agregar campo para número de factura" /></label>
          <label className="field full-width"><span>Detalle *</span><textarea required maxLength={3000} rows="5" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="¿Qué pasó o qué propones? Si es una falla, indica los pasos para reproducirla y qué esperabas que ocurriera." /><small>{form.description.length}/3000 caracteres. Evita incluir información privada de clientes.</small></label>
        </div>
        <div className="feedback-form-actions"><span>El nuevo registro comienza como «Pendiente».</span><button className="button button-primary" type="submit"><Icon name="check" size={16} />Guardar opinión</button></div>
      </form>

      <section className="panel feedback-history">
        <div className="panel-heading"><div><h2>Historial de comentarios</h2><p>{feedback.length} {feedback.length === 1 ? 'registro' : 'registros'} · {pendingCount} pendientes</p></div><span className="count-pill">{feedback.length}</span></div>
        <div className="feedback-filters">
          <label className="field"><span>Tipo</span><select className="select-control" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>Todos</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="field"><span>Estado</span><select className="select-control" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>Todos</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <span className="results-count">{sortedFeedback.length} mostrados</span>
        </div>
        {!sortedFeedback.length ? (
          <EmptyState icon="message" title={feedback.length ? 'No hay resultados con estos filtros' : 'Todavía no hay comentarios'} text={feedback.length ? 'Prueba otra categoría o estado.' : 'Las opiniones que registres aparecerán aquí para darles seguimiento.'} />
        ) : (
          <div className="feedback-list">{sortedFeedback.map((entry) => (
            <article className="feedback-entry" key={entry.id}>
              <div className="feedback-entry-top">
                <div className="feedback-entry-meta"><span className="feedback-category">{entry.category}</span><time dateTime={entry.createdAt}>{formatTimestamp(entry.createdAt)}</time></div>
                <div className="feedback-entry-actions">
                  <label className="visually-hidden" htmlFor={`feedback-status-${entry.id}`}>Estado de {entry.title}</label>
                  <select id={`feedback-status-${entry.id}`} className="select-control feedback-status" value={entry.status} onChange={(event) => onUpdateStatus(entry.id, event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
                  <button className="icon-button danger-hover" type="button" title={`Eliminar ${entry.title}`} aria-label={`Eliminar ${entry.title}`} onClick={() => remove(entry)}><Icon name="trash" size={16} /></button>
                </div>
              </div>
              <h3>{entry.title}</h3>
              <p className="feedback-description">{entry.description}</p>
            </article>
          ))}</div>
        )}
      </section>
    </section>
  );
}

function formatTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Fecha desconocida';
  return new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}
