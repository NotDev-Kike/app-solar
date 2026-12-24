export function estimateSolarSystem({ monthlyConsumption, peakSunHours, panelWatts, performanceRatio }) {
  const consumption = Math.max(0, Number(monthlyConsumption) || 0);
  const sunHours = Math.max(0, Number(peakSunHours) || 0);
  const watts = Math.max(1, Number(panelWatts) || 1);
  const performance = Math.min(1, Math.max(0.1, Number(performanceRatio) || 0.8));
  const requiredKw = sunHours > 0 ? consumption / (sunHours * 30 * performance) : 0;
  const panelCount = Math.ceil((requiredKw * 1000) / watts);
  const installedKw = panelCount * watts / 1000;
  return {
    requiredKw,
    panelCount,
    installedKw,
    estimatedMonthlyProduction: installedKw * sunHours * 30 * performance,
    estimatedAnnualProduction: installedKw * sunHours * 365 * performance
  };
}