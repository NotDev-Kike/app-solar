const numberFormat = new Intl.NumberFormat('es-HN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export const quoteCurrencies = [
  { code: 'HNL', label: 'Lempiras hondureños (HNL)' },
  { code: 'USD', label: 'Dólares estadounidenses (USD)' }
];

export function formatCurrency(value, code = 'HNL') {
  const amount = numberFormat.format(Number(value) || 0);
  if (code === 'HNL') return `L ${amount}`;
  if (code === 'USD') return `US$ ${amount}`;
  if (code === 'MXN') return `MX$ ${amount}`;
  return `${amount} ${code}`;
}

export function formatQuoteTotals(quotes) {
  if (!quotes.length) return 'Sin cotizaciones guardadas';
  const totals = quotes.reduce((result, quote) => {
    const code = quote.currency || 'MXN';
    result[code] = (result[code] || 0) + Number(quote.total || 0);
    return result;
  }, {});
  return Object.entries(totals)
    .map(([code, amount]) => `${code}: ${formatCurrency(amount, code)}`)
    .join(' · ');
}
