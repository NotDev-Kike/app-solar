import { useMemo, useState } from 'react';
import { estimateSolarSystem } from '../utils/solarformula.js';
import { Icon } from './Sidebar.jsx';

export default function SolarCalculator() {
  const [form, setForm] = useState({ monthlyConsumption: '450', peakSunHours: '5.5', panelWatts: '550', performanceRatio: '0.8' });
  const result = useMemo(() => estimateSolarSystem(form), [form]);
  const format = (value, decimals = 1) => Number.isFinite(value) ? value.toFixed(decimals) : '0.0';

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="module-page">
      <div className="page-title-row"><div><p className="eyebrow">PREDIMENSIONAMIENTO</p><h1>Diseño solar</h1><p className="lead">Estima rápidamente la potencia y cantidad de paneles a partir del consumo.</p></div></div>
      <div className="solar-layout">
        <div className="panel solar-input-panel">
          <div className="panel-heading"><div><h2>Datos de entrada</h2><p>Usa datos de recibo y del sitio del proyecto.</p></div><span className="input-icon"><Icon name="sun" size={20} /></span></div>
          <label className="field"><span>Consumo mensual del recibo (kWh)</span><div className="input-unit"><input type="number" min="0" step="1" value={form.monthlyConsumption} onChange={(event) => change('monthlyConsumption', event.target.value)} /><span>kWh/mes</span></div><small>Usa el consumo promedio de los últimos recibos.</small></label>
          <label className="field"><span>Horas solares pico promedio</span><div className="input-unit"><input type="number" min="0" max="12" step="0.1" value={form.peakSunHours} onChange={(event) => change('peakSunHours', event.target.value)} /><span>h/día</span></div><small>Consulta la irradiación local del sitio, no solo la ciudad cercana.</small></label>
          <label className="field"><span>Potencia nominal del panel</span><div className="input-unit"><input type="number" min="1" step="1" value={form.panelWatts} onChange={(event) => change('panelWatts', event.target.value)} /><span>W</span></div></label>
          <label className="field"><span>Factor global de rendimiento</span><div className="input-unit"><input type="number" min="0.1" max="1" step="0.01" value={form.performanceRatio} onChange={(event) => change('performanceRatio', event.target.value)} /><span>0–1</span></div><small>Valor inicial 0.80; considera temperatura, inversor, cableado y suciedad.</small></label>
          <div className="formula-note"><Icon name="document" size={16} /><span><strong>Fórmula utilizada</strong> kWh mensuales ÷ (HSP × 30 × rendimiento)</span></div>
        </div>
        <div className="solar-result-column">
          <div className="solar-hero"><div className="solar-hero-pattern" /><div className="solar-hero-content"><span className="solar-overline"><Icon name="sun" size={16} /> RESULTADO PRELIMINAR</span><div className="solar-capacity">{format(result.installedKw)} <span>kWp</span></div><p>Potencia fotovoltaica sugerida</p><div className="solar-panel-count"><span>{result.panelCount}</span> paneles de {Number(form.panelWatts) || 0} W</div></div><div className="solar-hero-orb"><Icon name="sun" size={60} strokeWidth={1.1} /></div></div>
          <div className="solar-result-grid"><div className="panel solar-metric"><span className="metric-icon green"><Icon name="bolt" size={17} /></span><small>Producción estimada / mes</small><strong>{format(result.estimatedMonthlyProduction, 0)} <em>kWh</em></strong><span className="metric-caption">Energía AC aproximada</span></div><div className="panel solar-metric"><span className="metric-icon blue"><Icon name="grid" size={17} /></span><small>Producción estimada / año</small><strong>{format(result.estimatedAnnualProduction, 0)} <em>kWh</em></strong><span className="metric-caption">Antes de restricciones del sitio</span></div></div>
          <div className="panel design-checklist"><div className="panel-heading"><div><h2>Para llevarlo a diseño</h2><p>Revisa estos puntos antes de cerrar el arreglo.</p></div></div><div className="checklist-grid"><span><Icon name="check" size={15} />Área disponible y orientación</span><span><Icon name="check" size={15} />Sombras por temporada</span><span><Icon name="check" size={15} />Compatibilidad de módulos e inversor</span><span><Icon name="check" size={15} />Límites de interconexión y norma local</span></div></div>
          <p className="calculation-disclaimer"><Icon name="alert" size={14} />Este cálculo es de prefactibilidad, no sustituye un estudio del sitio, diseño estructural, eléctrico ni revisión de interconexión.</p>
        </div>
      </div>
    </section>
  );
}