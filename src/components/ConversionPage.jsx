import { useEffect, useState } from 'react';
import { formatCurrency } from '../utils/currency.js';
import { Icon } from './Sidebar.jsx';

const converters = [
  {
    id: 'power',
    title: 'Potencia',
    description: 'W, kW y kWp',
    from: 'kW',
    to: 'W',
    units: [
      { id: 'W', factor: 1 },
      { id: 'kW', factor: 1000 },
      { id: 'kWp', factor: 1000 }
    ],
    note: '1 kW = 1,000 W. kWp expresa potencia pico nominal del módulo; no equivale necesariamente a la potencia AC entregada.'
  },
  {
    id: 'energy',
    title: 'Energía',
    description: 'Wh, kWh y MWh',
    from: 'kWh',
    to: 'Wh',
    units: [
      { id: 'Wh', factor: 1 },
      { id: 'kWh', factor: 1000 },
      { id: 'MWh', factor: 1000000 }
    ],
    note: '1 kWh = 1,000 Wh · 1 MWh = 1,000 kWh.'
  },
  {
    id: 'voltage',
    title: 'Tensión',
    description: 'mV, V y kV',
    from: 'V',
    to: 'kV',
    units: [
      { id: 'mV', factor: 0.001 },
      { id: 'V', factor: 1 },
      { id: 'kV', factor: 1000 }
    ],
    note: '1 kV = 1,000 V · 1 V = 1,000 mV.'
  },
  {
    id: 'current',
    title: 'Corriente',
    description: 'mA, A y kA',
    from: 'A',
    to: 'mA',
    units: [
      { id: 'mA', factor: 0.001 },
      { id: 'A', factor: 1 },
      { id: 'kA', factor: 1000 }
    ],
    note: '1 A = 1,000 mA · 1 kA = 1,000 A.'
  },
  {
    id: 'length',
    title: 'Longitud',
    description: 'mm, cm, m, pulgadas y pies',
    from: 'm',
    to: 'ft',
    units: [
      { id: 'mm', factor: 0.001 },
      { id: 'cm', factor: 0.01 },
      { id: 'm', factor: 1 },
      { id: 'in', label: 'pulg', factor: 0.0254 },
      { id: 'ft', label: 'pies', factor: 0.3048 }
    ],
    note: '1 pulgada = 25.4 mm · 1 pie = 0.3048 m.'
  },
  {
    id: 'area',
    title: 'Área',
    description: 'mm², cm², m² y ft²',
    from: 'mm²',
    to: 'm²',
    units: [
      { id: 'mm²', factor: 0.000001 },
      { id: 'cm²', factor: 0.0001 },
      { id: 'm²', factor: 1 },
      { id: 'ft²', factor: 0.09290304 }
    ],
    note: 'Las equivalencias de superficie se elevan al cuadrado; 1 m² ≈ 10.7639 ft².'
  },
  {
    id: 'temperature',
    title: 'Temperatura',
    description: '°C y °F',
    from: '°C',
    to: '°F',
    units: [{ id: '°C' }, { id: '°F' }],
    note: '°F = (°C × 9 ÷ 5) + 32 · °C = (°F − 32) × 5 ÷ 9.',
    convert: convertTemperature
  },
  {
    id: 'irradiance',
    title: 'Irradiancia solar',
    description: 'W/m² y kW/m²',
    from: 'kW/m²',
    to: 'W/m²',
    units: [
      { id: 'W/m²', factor: 1 },
      { id: 'kW/m²', factor: 1000 }
    ],
    note: '1 kW/m² = 1,000 W/m².'
  }
];

export default function ConversionPage({ settings, onUpdateSettings, onNotify }) {
  return (
    <section className="module-page conversion-page">
      <div className="page-title-row">
        <div><p className="eyebrow">HERRAMIENTAS DE INGENIERÍA</p><h1>Conversiones</h1><p className="lead">Convierte rápidamente unidades solares, eléctricas y de uso diario. Cambia la unidad de origen o destino en cada herramienta.</p></div>
      </div>
      <div className="conversion-grid">
        {converters.map((converter) => <UnitConverterCard key={converter.id} converter={converter} />)}
        <CurrencyConverter settings={settings} onUpdateSettings={onUpdateSettings} onNotify={onNotify} />
      </div>
      <p className="conversion-footnote"><Icon name="alert" size={14} />Resultados mostrados con hasta 6 decimales. Verifica las unidades y los valores de placa antes de utilizarlos en diseños, protecciones o documentos de oferta.</p>
    </section>
  );
}

function UnitConverterCard({ converter }) {
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState(converter.from);
  const [to, setTo] = useState(converter.to);
  const fromUnit = converter.units.find((unit) => unit.id === from);
  const toUnit = converter.units.find((unit) => unit.id === to);
  const numericAmount = amount.trim() === '' ? Number.NaN : Number(amount);
  const converted = Number.isFinite(numericAmount)
    ? converter.convert
      ? converter.convert(numericAmount, from, to)
      : numericAmount * fromUnit.factor / toUnit.factor
    : null;

  function swapUnits() {
    setFrom(to);
    setTo(from);
  }

  return (
    <article className="panel conversion-card">
      <div className="conversion-card-heading">
        <span className="conversion-icon"><Icon name="convert" size={17} /></span>
        <div><h2>{converter.title}</h2><p>{converter.description}</p></div>
      </div>
      <label className="field conversion-amount"><span>Cantidad</span><input type="number" step="any" value={amount} onChange={(event) => setAmount(event.target.value)} aria-label={`Cantidad de ${converter.title.toLowerCase()}`} /></label>
      <div className="conversion-units">
        <label className="field"><span>De</span><select value={from} onChange={(event) => setFrom(event.target.value)} aria-label={`Unidad de origen de ${converter.title.toLowerCase()}`}>{converter.units.map((unit) => <option key={unit.id} value={unit.id}>{unit.label || unit.id}</option>)}</select></label>
        <button className="conversion-swap" type="button" onClick={swapUnits} aria-label={`Intercambiar unidades de ${converter.title.toLowerCase()}`} title="Intercambiar unidades"><Icon name="convert" size={16} /></button>
        <label className="field"><span>A</span><select value={to} onChange={(event) => setTo(event.target.value)} aria-label={`Unidad de destino de ${converter.title.toLowerCase()}`}>{converter.units.map((unit) => <option key={unit.id} value={unit.id}>{unit.label || unit.id}</option>)}</select></label>
      </div>
      <div className="conversion-result" aria-live="polite"><small>Resultado</small><strong>{converted === null ? '—' : formatNumber(converted)} <span>{toUnit.label || toUnit.id}</span></strong></div>
      <p className="conversion-note">{converter.note}</p>
    </article>
  );
}

function CurrencyConverter({ settings, onUpdateSettings, onNotify }) {
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('HNL');
  const [rateInput, setRateInput] = useState(String(settings.usdToHnl ?? ''));
  const rate = Number(rateInput);
  const hasRate = rateInput.trim() !== '' && Number.isFinite(rate) && rate > 0;
  const numericAmount = amount.trim() === '' ? Number.NaN : Number(amount);
  const converted = !Number.isFinite(numericAmount)
    ? null
    : from === to
      ? numericAmount
      : hasRate
        ? from === 'USD' ? numericAmount * rate : numericAmount / rate
        : null;

  useEffect(() => {
    setRateInput(String(settings.usdToHnl ?? ''));
  }, [settings.usdToHnl]);

  function saveRate() {
    const parsedRate = rateInput.trim() === '' ? '' : Number(rateInput);
    if (parsedRate !== '' && (!Number.isFinite(parsedRate) || parsedRate <= 0)) {
      onNotify('La tasa debe ser mayor que cero, o quedar vacía.');
      return;
    }
    onUpdateSettings({ ...settings, usdToHnl: parsedRate === '' ? '' : String(parsedRate) });
    onNotify(parsedRate === '' ? 'Tasa de conversión eliminada.' : 'Tasa guardada y lista para cotizaciones.');
  }

  function swapUnits() {
    setFrom(to);
    setTo(from);
  }

  return (
    <article className="panel conversion-card currency-conversion-card">
      <div className="conversion-card-heading">
        <span className="conversion-icon"><Icon name="document" size={17} /></span>
        <div><h2>Moneda</h2><p>Lempiras hondureños y dólares</p></div>
      </div>
      <label className="field conversion-amount"><span>Cantidad</span><input type="number" step="any" value={amount} onChange={(event) => setAmount(event.target.value)} aria-label="Cantidad de moneda" /></label>
      <div className="conversion-units">
        <label className="field"><span>De</span><select value={from} onChange={(event) => setFrom(event.target.value)} aria-label="Moneda de origen"><option value="USD">USD · Dólares</option><option value="HNL">HNL · Lempiras</option></select></label>
        <button className="conversion-swap" type="button" onClick={swapUnits} aria-label="Intercambiar monedas" title="Intercambiar monedas"><Icon name="convert" size={16} /></button>
        <label className="field"><span>A</span><select value={to} onChange={(event) => setTo(event.target.value)} aria-label="Moneda de destino"><option value="HNL">HNL · Lempiras</option><option value="USD">USD · Dólares</option></select></label>
      </div>
      <div className="conversion-result" aria-live="polite"><small>Resultado</small><strong>{converted === null ? 'Configura la tasa' : formatCurrency(converted, to)}</strong></div>
      <div className="currency-rate-editor">
        <label className="field"><span>Tasa de referencia (HNL por 1 USD)</span><input type="number" min="0.0001" step="0.0001" value={rateInput} onChange={(event) => setRateInput(event.target.value)} placeholder="Ej. tasa usada por tu empresa" /></label>
        <button className="button button-secondary" type="button" onClick={saveRate}>Guardar tasa</button>
      </div>
      <p className="conversion-note">{hasRate ? `1 USD = ${formatNumber(rate)} HNL. ` : 'Ingresa una tasa válida para convertir. '}La tasa es manual; al guardarla también se utilizará como referencia en las cotizaciones.</p>
    </article>
  );
}

function convertTemperature(value, from, to) {
  if (from === to) return value;
  return from === '°C' ? value * 9 / 5 + 32 : (value - 32) * 5 / 9;
}

function formatNumber(value) {
  return new Intl.NumberFormat('es-HN', { maximumFractionDigits: 6 }).format(value);
}
