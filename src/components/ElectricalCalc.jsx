import { useMemo, useState } from 'react';
import { Icon } from './Sidebar.jsx';

const resistivity = { copper: 0.01724, aluminum: 0.0282 };

export default function ElectricalCalc() {
  const [form, setForm] = useState({ phase: 'single', power: '5000', voltage: '240', powerFactor: '0.95', material: 'copper', distance: '25', area: '10' });
  const result = useMemo(() => {
    const power = Math.max(0, Number(form.power) || 0);
    const voltage = Math.max(0, Number(form.voltage) || 0);
    const powerFactor = Math.min(1, Math.max(0.01, Number(form.powerFactor) || 0.01));
    const distance = Math.max(0, Number(form.distance) || 0);
    const area = Math.max(0.01, Number(form.area) || 0.01);
    const phases = form.phase === 'three';
    const current = voltage > 0 ? power / (voltage * powerFactor * (phases ? Math.sqrt(3) : 1)) : 0;
    const factor = phases ? Math.sqrt(3) : 2;
    const voltageDrop = factor * distance * current * resistivity[form.material] / area;
    const percentage = voltage > 0 ? voltageDrop / voltage * 100 : 0;
    return { current, voltageDrop, percentage, endVoltage: Math.max(0, voltage - voltageDrop) };
  }, [form]);

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  const safe = (value, decimals = 2) => Number.isFinite(value) ? value.toFixed(decimals) : '0.00';

  return (
    <section className="module-page">
      <div className="page-title-row"><div><p className="eyebrow">VERIFICACIÓN PRELIMINAR</p><h1>Cálculo eléctrico</h1><p className="lead">Calcula corriente y caída de tensión para una revisión inicial del circuito.</p></div></div>
      <div className="electrical-layout">
        <div className="panel electrical-form-panel">
          <div className="panel-heading"><div><h2>Parámetros del circuito</h2><p>Indica la carga y las condiciones del conductor.</p></div><span className="input-icon blue-tint"><Icon name="bolt" size={19} /></span></div>
          <div className="field"><span className="field-label">Tipo de sistema</span><div className="segmented-control"><button className={form.phase === 'single' ? 'selected' : ''} onClick={() => change('phase', 'single')}>Monofásico</button><button className={form.phase === 'three' ? 'selected' : ''} onClick={() => change('phase', 'three')}>Trifásico</button></div></div>
          <div className="form-grid">
            <label className="field"><span>Potencia de carga (W)</span><input type="number" min="0" step="1" value={form.power} onChange={(event) => change('power', event.target.value)} /></label>
            <label className="field"><span>Tensión nominal (V)</span><input type="number" min="1" step="1" value={form.voltage} onChange={(event) => change('voltage', event.target.value)} /></label>
            <label className="field"><span>Factor de potencia</span><input type="number" min="0.01" max="1" step="0.01" value={form.powerFactor} onChange={(event) => change('powerFactor', event.target.value)} /></label>
            <label className="field"><span>Material del conductor</span><select value={form.material} onChange={(event) => change('material', event.target.value)}><option value="copper">Cobre</option><option value="aluminum">Aluminio</option></select></label>
            <label className="field"><span>Longitud de ida (m)</span><input type="number" min="0" step="1" value={form.distance} onChange={(event) => change('distance', event.target.value)} /></label>
            <label className="field"><span>Sección del conductor (mm²)</span><input type="number" min="0.01" step="0.5" value={form.area} onChange={(event) => change('area', event.target.value)} /></label>
          </div>
          <div className="formula-note"><Icon name="document" size={16} /><span><strong>Método de estimación</strong>Resistividad a 20 °C; no considera reactancia ni temperatura de operación.</span></div>
        </div>
        <div className="electrical-results">
          <div className="panel current-card"><span className="metric-icon blue"><Icon name="bolt" size={17} /></span><small>Corriente de línea calculada</small><strong>{safe(result.current)} <em>A</em></strong><span className="metric-caption">A partir de potencia y factor de potencia</span></div>
          <div className="panel drop-card"><div className="drop-heading"><span className="metric-icon green"><Icon name="arrowRight" size={17} /></span><div><small>Caída de tensión estimada</small><strong>{safe(result.percentage)}<em>%</em></strong></div><span className={`drop-indicator ${result.percentage > 3 ? 'high' : ''}`}>{result.percentage > 3 ? 'Revisar' : 'Bajo 3%'}</span></div><div className="drop-bar"><span style={{ width: `${Math.min(result.percentage / 6 * 100, 100)}%` }} /></div><div className="drop-detail"><span>Caída calculada <strong>{safe(result.voltageDrop)} V</strong></span><span>Tensión al final <strong>{safe(result.endVoltage)} V</strong></span></div></div>
          <div className="panel calc-guidance"><span className="guidance-icon"><Icon name="shield" size={17} /></span><div><strong>Verificación profesional requerida</strong><p>Confirma ampacidad, método de instalación, temperatura, agrupamiento, protección contra sobrecorriente, puesta a tierra y código/norma aplicable.</p></div></div>
          <div className="panel formula-card"><strong>Fórmulas de referencia</strong><p><code>{form.phase === 'three' ? 'I = P ÷ (√3 × V × FP)' : 'I = P ÷ (V × FP)'}</code></p><p><code>ΔV = factor × L × I × ρ ÷ S</code></p><small>Trifásico: factor √3. Monofásico: factor 2 para circuito de ida y vuelta.</small></div>
        </div>
      </div>
      <p className="calculation-disclaimer"><Icon name="alert" size={14} />Herramienta de apoyo educativo y estimación inicial. No determina por sí sola el calibre ni reemplaza cálculos exigidos por la normativa eléctrica local.</p>
    </section>
  );
}