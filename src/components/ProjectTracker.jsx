import { useMemo, useState } from 'react';
import { EmptyState, formatDate, StatusBadge } from './shared.jsx';
import { Icon } from './Sidebar.jsx';

const statuses = ['Nueva consulta', 'En diseño', 'En instalación', 'Completado'];
const emptyForm = { name: '', client: '', location: '', capacity: '', status: 'Nueva consulta', startDate: '', notes: '' };

export default function ProjectTracker({ projects, onChange, onNotify }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const filteredProjects = useMemo(() => projects.filter((project) => {
    const matchesQuery = `${project.name} ${project.client} ${project.location}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === 'Todos' || project.status === filter);
  }), [projects, query, filter]);

  function openNew() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(project) {
    setEditing(project.id);
    setForm({ ...emptyForm, ...project, capacity: project.capacity ?? '' });
    setModalOpen(true);
  }

  function saveProject(event) {
    event.preventDefault();
    const name = form.name.trim();
    const client = form.client.trim();
    const capacity = Number(form.capacity) || 0;
    if (!name || !client) {
      onNotify('Escribe el nombre del proyecto y el cliente; no pueden quedar vacíos.');
      return;
    }
    if (!Number.isFinite(capacity) || capacity < 0) {
      onNotify('La capacidad debe ser un número igual o mayor que cero.');
      return;
    }
    const project = {
      ...form,
      name,
      client,
      location: form.location.trim(),
      notes: form.notes.trim(),
      capacity,
      id: editing || crypto.randomUUID(),
      createdAt: editing ? projects.find((item) => item.id === editing)?.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    onChange(editing ? projects.map((item) => item.id === editing ? project : item) : [project, ...projects]);
    onNotify(editing ? 'Proyecto actualizado.' : 'Proyecto creado correctamente.');
    setForm(emptyForm);
    setEditing(null);
    setModalOpen(false);
  }

  function deleteProject(project) {
    if (window.confirm(`¿Eliminar el proyecto de ${project.client}? Esta acción no se puede deshacer.`)) {
      onChange(projects.filter((item) => item.id !== project.id));
      onNotify('Proyecto eliminado.');
    }
  }

  return (
    <section className="module-page">
      <div className="page-title-row">
        <div><p className="eyebrow">GESTIÓN DE TRABAJO</p><h1>Proyectos</h1><p className="lead">Da seguimiento a clientes, diseño e instalaciones de principio a fin.</p></div>
        <button className="button button-primary" onClick={openNew}><Icon name="plus" size={17} />Nuevo proyecto</button>
      </div>
      <div className="panel project-panel">
        <div className="toolbar">
          <label className="search-box"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar cliente o proyecto..." /></label>
          <select className="select-control" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filtrar por etapa"><option>Todos</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
          <span className="results-count">{filteredProjects.length} {filteredProjects.length === 1 ? 'proyecto' : 'proyectos'}</span>
        </div>
        {filteredProjects.length === 0 ? <EmptyState icon="briefcase" title={projects.length ? 'No encontramos proyectos' : 'Aún no tienes proyectos'} text={projects.length ? 'Prueba otra búsqueda o cambia el filtro.' : 'Agrega tu primer cliente para empezar a organizar su sistema solar.'} action={!projects.length ? 'Crear primer proyecto' : undefined} onClick={openNew} /> : (
          <div className="table-wrap"><table className="projects-table"><thead><tr><th>CLIENTE / PROYECTO</th><th>UBICACIÓN</th><th>ETAPA</th><th>SISTEMA</th><th>ACTUALIZADO</th><th></th></tr></thead><tbody>
            {filteredProjects.map((project) => <tr key={project.id}>
              <td><div className="client-cell"><span className="client-avatar">{(project.client || '?').slice(0, 1).toUpperCase()}</span><span><strong>{project.client}</strong><small>{project.name}</small></span></div></td>
              <td>{project.location || '—'}</td><td><StatusBadge status={project.status} /></td>
              <td className="capacity-value">{Number(project.capacity || 0).toFixed(1)} kWp</td><td>{formatDate(project.updatedAt || project.createdAt)}</td>
              <td><div className="row-actions"><button className="icon-button" title="Editar proyecto" onClick={() => openEdit(project)}><Icon name="edit" size={16} /></button><button className="icon-button danger-hover" title="Eliminar proyecto" onClick={() => deleteProject(project)}><Icon name="trash" size={16} /></button></div></td>
            </tr>)}
          </tbody></table></div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setModalOpen(false); setEditing(null); } }}>
            <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
              <div className="modal-heading"><div><h2 id="project-modal-title">{editing ? 'Editar proyecto' : 'Nuevo proyecto'}</h2><p>Registra los datos principales del cliente y su instalación.</p></div><button className="icon-button" onClick={() => { setModalOpen(false); setEditing(null); }} aria-label="Cerrar"><Icon name="close" size={19} /></button></div>
              <form onSubmit={saveProject}>
                <div className="form-grid">
                  <label className="field full-width"><span>Nombre del proyecto *</span><input required value={form.name || ''} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ej. Sistema residencial Casa López" /></label>
                  <label className="field"><span>Cliente *</span><input required value={form.client || ''} onChange={(event) => setForm({ ...form, client: event.target.value })} placeholder="Nombre del cliente" /></label>
                  <label className="field"><span>Ubicación</span><input value={form.location || ''} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="Ciudad, estado" /></label>
                  <label className="field"><span>Capacidad del sistema (kWp)</span><input type="number" min="0" step="0.01" value={form.capacity || ''} onChange={(event) => setForm({ ...form, capacity: event.target.value })} placeholder="Ej. 5.4" /></label>
                  <label className="field"><span>Etapa</span><select value={form.status || statuses[0]} onChange={(event) => setForm({ ...form, status: event.target.value })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
                  <label className="field"><span>Fecha de inicio</span><input type="date" value={form.startDate || ''} onChange={(event) => setForm({ ...form, startDate: event.target.value })} /></label>
                  <label className="field full-width"><span>Notas</span><textarea rows="3" value={form.notes || ''} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Consumo, requerimientos, pendientes..." /></label>
                </div>
                <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => { setModalOpen(false); setEditing(null); }}>Cancelar</button><button className="button button-primary" type="submit"><Icon name="check" size={16} />{editing ? 'Guardar cambios' : 'Crear proyecto'}</button></div>
              </form>
            </div>
        </div>
      )}
    </section>
  );
}