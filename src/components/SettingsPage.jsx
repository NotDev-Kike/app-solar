import { useEffect, useState } from 'react';
import { quoteCurrencies } from '../utils/currency.js';
import { Icon } from './Sidebar.jsx';

export default function SettingsPage({ settings, onSave, onNotify, onExport, onImport }) {
  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function save(event) {
    event.preventDefault();
    const exchangeRate = form.usdToHnl === '' ? '' : Number(form.usdToHnl);
    if (exchangeRate !== '' && (!Number.isFinite(exchangeRate) || exchangeRate <= 0)) {
      onNotify('La tasa de cambio debe ser mayor que cero, o quedar vacía.');
      return;
    }
    onSave({ ...form, usdToHnl: exchangeRate === '' ? '' : String(exchangeRate) });
    onNotify('Ajustes guardados.');
  }

  return (
    <section className="module-page settings-page">
      <div className="page-title-row">
        <div><p className="eyebrow">PERFIL Y PREFERENCIAS</p><h1>Ajustes</h1><p className="lead">Configura tus datos de contacto y las monedas para trabajar en Honduras.</p></div>
      </div>

      <form onSubmit={save} className="settings-layout">
        <div className="panel settings-panel">
          <div className="panel-heading"><div><h2>Datos del perfil</h2><p>Estos datos se muestran en las propuestas que imprimas.</p></div><span className="input-icon"><Icon name="briefcase" size={18} /></span></div>
          <div className="form-grid">
            <label className="field"><span>Nombre del ingeniero</span><input value={form.engineerName} onChange={(event) => update('engineerName', event.target.value)} placeholder="Nombre y apellido" /></label>
            <label className="field"><span>Empresa</span><input value={form.companyName} onChange={(event) => update('companyName', event.target.value)} placeholder="Nombre de la empresa" /></label>
            <label className="field"><span>Teléfono</span><input type="tel" value={form.phone} onChange={(event) => update('phone', event.target.value)} placeholder="+504 ..." /></label>
            <label className="field"><span>Correo electrónico</span><input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="nombre@empresa.com" /></label>
            <label className="field"><span>País de trabajo</span><input value="Honduras" readOnly /></label>
          </div>
        </div>

        <div className="panel settings-panel currency-settings-panel">
          <div className="panel-heading"><div><h2>Moneda y conversión</h2><p>Usa lempiras o dólares en cada cotización.</p></div><span className="input-icon"><Icon name="document" size={18} /></span></div>
          <div className="form-grid">
            <label className="field"><span>Moneda predeterminada de cotización</span><select value={form.defaultCurrency} onChange={(event) => update('defaultCurrency', event.target.value)}>{quoteCurrencies.map((currency) => <option key={currency.code} value={currency.code}>{currency.label}</option>)}</select><small>Solo aplica a cotizaciones nuevas; las guardadas conservan su moneda.</small></label>
            <label className="field"><span>Tasa de referencia (HNL por 1 USD)</span><input type="number" min="0.0001" step="0.0001" value={form.usdToHnl} onChange={(event) => update('usdToHnl', event.target.value)} placeholder="Opcional" /></label>
          </div>
          <div className="settings-note"><Icon name="alert" size={16} /><p>La tasa no se actualiza automáticamente. Si la ingresas, se mostrará un equivalente aproximado en la otra moneda; confirma la tasa que use tu empresa o consulta el BCH antes de emitir la cotización.</p></div>
          <button className="button button-primary settings-save" type="submit"><Icon name="check" size={16} />Guardar ajustes</button>
        </div>
      </form>

      <div className="panel backup-settings">
        <div><h2>Copias de seguridad</h2><p>Exporta o restaura tus proyectos, cotizaciones y preferencias.</p></div>
        <div className="backup-actions"><button className="button button-secondary" type="button" onClick={onImport}><Icon name="upload" size={16} />Restaurar respaldo</button><button className="button button-secondary" type="button" onClick={onExport}><Icon name="download" size={16} />Exportar respaldo</button></div>
      </div>
    </section>
  );
}
