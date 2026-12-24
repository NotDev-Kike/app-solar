import { useEffect, useMemo, useState } from 'react';
import { Icon } from './Sidebar.jsx';
import { EmptyState } from './shared.jsx';
import { quoteCurrencies } from '../utils/currency.js';

const defaults = {
  client: '',
  monthlyKwh: '450',
  rate: '',
  sunHours: '5.5',
  efficiency: '0.8',
  panelWatt: '550',
  panelPrice: '',
  installPerWatt: '',
  otherCosts: '0'
};

export default function QuoteBuilder({ onSave, quotes, currency, defaultCurrency, settings, storageMode = 'local' }) {
  const [form, setForm] = useState(() => ({ ...defaults, currency: defaultCurrency }));
  const [notice, setNotice] = useState('');
  const [printData, setPrintData] = useState(null);
  const values = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, Number(value) || 0]));
  const hasCosts = Boolean(form.panelPrice.trim() && form.installPerWatt.trim());
  const estimate = useMemo(() => {
    const consumption = Math.max(values.monthlyKwh, 0);
    const rate = Math.max(values.rate, 0);
    const sunHours = Math.min(Math.max(values.sunHours, 0.1), 12);
    const efficiency = Math.min(Math.max(values.efficiency || 0.8, 0.1), 1);
    const panelWatt = Math.max(values.panelWatt, 1);
    const recommendedKw = consumption / (sunHours * 30 * efficiency);
    const panelCount = Math.ceil((recommendedKw * 1000) / panelWatt);
    const capacity = panelCount * panelWatt / 1000;
    const monthlyProduction = capacity * sunHours * 30 * efficiency;
    const panelCost = panelCount * Math.max(values.panelPrice, 0);
    const installationCost = capacity * 1000 * Math.max(values.installPerWatt, 0);
    const otherCosts = Math.max(values.otherCosts, 0);
    const total = panelCost + installationCost + otherCosts;
    const offset = consumption > 0 ? Math.min(monthlyProduction / consumption, 1) : 0;
    const monthlySavings = consumption * rate * offset;
    const paybackYears = monthlySavings > 0 ? total / (monthlySavings * 12) : 0;
    return { panelCount, capacity, monthlyProduction, panelCost, installationCost, otherCosts, total, monthlySavings, paybackYears };
  }, [values.monthlyKwh, values.rate, values.sunHours, values.efficiency, values.panelWatt, values.panelPrice, values.installPerWatt, values.otherCosts]);

  useEffect(() => {
    if (!printData) return undefined;
    const timeoutId = window.setTimeout(() => window.print(), 80);
    return () => window.clearTimeout(timeoutId);
  }, [printData]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function createQuote() {
    return {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      client: form.client.trim(),
      monthlyKwh: values.monthlyKwh,
      rate: values.rate,
      hasTariff: Boolean(form.rate.trim()),
      panelWatt: Math.max(values.panelWatt, 1),
      panelCount: estimate.panelCount,
      capacity: estimate.capacity,
      monthlyProduction: estimate.monthlyProduction,
      monthlySavings: estimate.monthlySavings,
      panelCost: estimate.panelCost,
      installationCost: estimate.installationCost,
      otherCosts: estimate.otherCosts,
      total: estimate.total,
      currency: form.currency,
      exchangeRate: Number(settings.usdToHnl) || null,
      status: 'Borrador'
    };
  }

  function save() {
    if (!form.client.trim()) {
      setNotice('Escribe el nombre del cliente para guardar la cotización.');
      return;
    }
    if (!hasCosts) {
      setNotice('Ingresa el precio real del panel y el costo de instalación por watt para guardar una cotización útil.');
      return;
    }
    onSave(createQuote());
    setNotice('');
  }

  function printQuote(quote, isCurrentEstimate = false) {
    if (!quote.client.trim()) {
      setNotice('Escribe el nombre del cliente para preparar la propuesta.');
      return;
    }
    if (isCurrentEstimate && !hasCosts) {
      setNotice('Ingresa el precio real del panel y el costo de instalación por watt antes de imprimir.');
      return;
    }
    setNotice('');
    setPrintData(quote);
  }

  const money = (amount, code = form.currency) => currency(amount, code);
  const equivalent = hasCosts ? getCurrencyEquivalent(estimate.total, form.currency, settings.usdToHnl) : null;
  const safe = (value, decimals = 1) => Number.isFinite(value) ? value.toFixed(decimals) : '0.0';

  return (
    <section className="module-page">
      <div className="page-title-row">
        <div><p className="eyebrow">PROPUESTAS COMERCIALES</p><h1>Cotizaciones</h1><p className="lead">Arma una propuesta preliminar a partir del consumo, el recurso solar y tus costos.</p></div>
      </div>
      <div className="quote-layout">
        <div className="panel quote-form-panel">
          <div className="panel-heading"><div><h2>Datos del sistema</h2><p>Completa los datos para estimar la propuesta.</p></div><span className="step-label">NUEVA PROPUESTA</span></div>
          {notice && <div className="inline-warning"><Icon name="alert" size={16} />{notice}</div>}
          <div className="form-grid">
            <label className="field full-width"><span>Cliente *</span><input value={form.client} onChange={(event) => update('client', event.target.value)} placeholder="Nombre de cliente o empresa" /></label>
            <label className="field full-width"><span>Moneda de esta cotización</span><select value={form.currency} onChange={(event) => update('currency', event.target.value)}>{quoteCurrencies.map((currencyOption) => <option key={currencyOption.code} value={currencyOption.code}>{currencyOption.label}</option>)}</select><small>Elige la moneda antes de ingresar costos; cambiarla no convierte los montos automáticamente.</small></label>
            <label className="field"><span>Consumo mensual (kWh)</span><input type="number" min="0" step="1" value={form.monthlyKwh} onChange={(event) => update('monthlyKwh', event.target.value)} /></label>
            <label className="field"><span>Tarifa eléctrica ({form.currency}/kWh)</span><input type="number" min="0" step="0.01" value={form.rate} onChange={(event) => update('rate', event.target.value)} placeholder="Según recibo" /></label>
            <label className="field"><span>Horas solares pico / día</span><input type="number" min="0.1" max="12" step="0.1" value={form.sunHours} onChange={(event) => update('sunHours', event.target.value)} /></label>
            <label className="field"><span>Factor de rendimiento</span><input type="number" min="0.1" max="1" step="0.01" value={form.efficiency} onChange={(event) => update('efficiency', event.target.value)} /></label>
            <div className="field-divider full-width"><span>Costos del proyecto</span></div>
            <label className="field"><span>Potencia del panel (W)</span><input type="number" min="1" step="1" value={form.panelWatt} onChange={(event) => update('panelWatt', event.target.value)} /></label>
            <label className="field"><span>Precio por panel ({form.currency})</span><input type="number" min="0" step="0.01" value={form.panelPrice} onChange={(event) => update('panelPrice', event.target.value)} placeholder="Ingresa tu costo" /></label>
            <label className="field"><span>Instalación por watt ({form.currency}/W)</span><input type="number" min="0" step="0.01" value={form.installPerWatt} onChange={(event) => update('installPerWatt', event.target.value)} placeholder="Ingresa tu costo" /></label>
            <label className="field"><span>Otros costos ({form.currency})</span><input type="number" min="0" step="0.01" value={form.otherCosts} onChange={(event) => update('otherCosts', event.target.value)} /></label>
          </div>
          <div className="quote-actions"><button className="button button-secondary" onClick={() => printQuote(createQuote(), true)}><Icon name="document" size={16} />Imprimir / PDF</button><button className="button button-primary" onClick={save}><Icon name="check" size={17} />Guardar cotización</button></div>
        </div>

        <aside className="quote-side">
          <div className="quote-result-card">
            <div className="result-top"><span className="result-sun"><Icon name="sun" size={20} /></span><span className="result-kicker">ESTIMACIÓN DEL SISTEMA</span></div>
            <strong className="result-total">{hasCosts ? money(estimate.total) : 'Pendiente'}</strong><span className="result-caption">Inversión preliminar estimada</span>
            {equivalent && <span className="quote-equivalent">≈ {money(equivalent.amount, equivalent.currency)} · conversión referencial</span>}
            <div className="result-divider" />
            <div className="result-metrics"><div><span>Paneles recomendados</span><strong>{estimate.panelCount} <small>unid.</small></strong></div><div><span>Capacidad instalada</span><strong>{safe(estimate.capacity)} <small>kWp</small></strong></div><div><span>Producción mensual</span><strong>{safe(estimate.monthlyProduction, 0)} <small>kWh</small></strong></div><div><span>Ahorro mensual estimado</span><strong>{form.rate ? money(estimate.monthlySavings) : 'Ingresa tarifa'}</strong></div></div>
            <div className="payback-note"><Icon name="bolt" size={15} />Retorno simple aprox. <strong>{estimate.paybackYears ? `${safe(estimate.paybackYears)} años` : '—'}</strong></div>
          </div>
          <div className="panel cost-panel"><h3>Desglose estimado</h3><div className="cost-row"><span>Paneles ({estimate.panelCount})</span><strong>{form.panelPrice ? money(estimate.panelCost) : 'Pendiente'}</strong></div><div className="cost-row"><span>Instalación</span><strong>{form.installPerWatt ? money(estimate.installationCost) : 'Pendiente'}</strong></div><div className="cost-row"><span>Otros costos</span><strong>{money(estimate.otherCosts)}</strong></div><div className="cost-row cost-total"><span>Total del proyecto</span><strong>{hasCosts ? money(estimate.total) : 'Pendiente'}</strong></div></div>
          <p className="calculation-disclaimer"><Icon name="alert" size={14} />Estimación inicial; valida el diseño, tarifas, sombras, protecciones, estructura e impuestos antes de presentar una oferta.</p>
        </aside>
      </div>
      <div className="panel saved-quotes-panel">
        <div className="panel-heading"><div><h2>Cotizaciones guardadas</h2><p>{storageMode === 'cloud' ? 'Propuestas guardadas en tu cuenta' : 'Propuestas guardadas en este dispositivo'}</p></div><span className="count-pill">{quotes.length}</span></div>
        {!quotes.length ? <EmptyState icon="document" title="Todavía no hay cotizaciones" text="Guarda una estimación para verla aquí." /> : <div className="table-wrap"><table><thead><tr><th>CLIENTE</th><th>FECHA</th><th>PANELES</th><th>SISTEMA</th><th>INVERSIÓN</th><th>ESTADO</th><th></th></tr></thead><tbody>{quotes.map((quote) => <tr key={quote.id}><td><strong>{quote.client}</strong></td><td>{new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium' }).format(new Date(quote.createdAt))}</td><td>{quote.panelCount}</td><td>{Number(quote.capacity).toFixed(1)} kWp</td><td><strong>{money(quote.total, quote.currency || 'HNL')}</strong></td><td><span className="status-badge status-quote"><span />{quote.status}</span></td><td><button className="icon-button" title={`Imprimir cotización de ${quote.client}`} onClick={() => printQuote(quote)}><Icon name="document" size={16} /></button></td></tr>)}</tbody></table></div>}
      </div>
      {printData && <PrintableQuote quote={printData} money={money} settings={settings} />}
    </section>
  );
}

function PrintableQuote({ quote, money, settings }) {
  const currencyCode = quote.currency || 'HNL';
  const formattedDate = new Intl.DateTimeFormat('es-HN', { dateStyle: 'long' }).format(new Date(quote.createdAt));
  const panelCost = Number(quote.panelCost ?? Number(quote.panelCount) * 2800);
  const installationCost = Number(quote.installationCost ?? 0);
  const otherCosts = Number(quote.otherCosts ?? Math.max(Number(quote.total) - panelCost - installationCost, 0));
  const exchangeRate = Number(quote.exchangeRate) || 0;
  const equivalent = getCurrencyEquivalent(Number(quote.total), currencyCode, exchangeRate);
  const company = settings.companyName.trim() || 'SolarDesk';
  return (
    <article className="print-document">
      <header className="print-header"><div className="print-brand"><span className="print-brand-icon">☼</span><span>{company}<small>HONDURAS · INGENIERÍA SOLAR</small></span></div><span className="print-status">PROPUESTA PRELIMINAR</span></header>
      <div className="print-title"><p>{formattedDate}</p><h1>Propuesta de sistema fotovoltaico</h1><span>Preparada para <strong>{quote.client}</strong></span></div>
      {(settings.engineerName || settings.phone || settings.email) && <p className="print-contact">{[settings.engineerName, settings.phone, settings.email].filter(Boolean).join(' · ')}</p>}
      <div className="print-highlight"><div><small>POTENCIA PROPUESTA</small><strong>{Number(quote.capacity).toFixed(2)} kWp</strong></div><div><small>MÓDULOS FOTOVOLTAICOS</small><strong>{quote.panelCount} × {quote.panelWatt || 550} W</strong></div><div><small>PRODUCCIÓN ESTIMADA</small><strong>{Math.round(quote.monthlyProduction || 0)} kWh/mes</strong></div></div>
      <h2>Resumen de inversión</h2>
      <div className="print-cost-row"><span>Módulos fotovoltaicos ({quote.panelCount} unidades)</span><strong>{money(panelCost, currencyCode)}</strong></div>
      <div className="print-cost-row"><span>Instalación y puesta en marcha</span><strong>{money(installationCost, currencyCode)}</strong></div>
      <div className="print-cost-row"><span>Ingeniería, equipos complementarios y otros costos</span><strong>{money(otherCosts, currencyCode)}</strong></div>
      <div className="print-total"><span>Inversión estimada del proyecto</span><strong>{money(quote.total, currencyCode)}</strong></div>
      {equivalent && <div className="print-savings"><span>Equivalente referencial (1 USD = {exchangeRate} HNL)</span><strong>{money(equivalent.amount, equivalent.currency)}</strong></div>}
      <div className="print-savings"><span>Ahorro mensual potencial estimado</span><strong>{quote.hasTariff || Number(quote.rate) > 0 ? money(quote.monthlySavings || 0, currencyCode) : 'Pendiente de tarifa'}</strong></div>
      <div className="print-terms"><h2>Alcance y validaciones</h2><p>Esta propuesta es una estimación preliminar basada en los datos de consumo y costos proporcionados. La configuración final, producción y precio están sujetos a visita técnica, análisis de sombras, validación estructural, selección de inversor y protecciones, disponibilidad de equipos, tarifas, impuestos y requisitos de interconexión de la zona.</p><p>El ahorro real depende del consumo, el recurso solar, la tarifa y las condiciones operativas del sitio. No constituye una garantía de producción, ahorro, aprobación de interconexión ni oferta contractual definitiva.</p></div>
      <footer className="print-footer"><span>{company} · Propuesta de ingeniería solar</span><span>Documento preliminar · Valores en {currencyCode}</span></footer>
    </article>
  );
}

function getCurrencyEquivalent(amount, fromCurrency, exchangeRate) {
  const rate = Number(exchangeRate) || 0;
  if (rate <= 0 || !['HNL', 'USD'].includes(fromCurrency)) return null;
  return fromCurrency === 'HNL'
    ? { amount: amount / rate, currency: 'USD' }
    : { amount: amount * rate, currency: 'HNL' };
}