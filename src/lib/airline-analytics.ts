import { z } from 'zod';

export const horizons = ['0–7 Days', '8–30 Days', '31–90 Days'] as const;
export const pricingRowSchema = z.object({
  id: z.string(), route: z.string(), destination: z.string(), cabin: z.string(), horizon: z.string(),
  current_fare: z.number().positive(), recommended_fare: z.number().positive(),
  price_elasticity: z.number().negative(), forecast_load_factor: z.number().min(0).max(100),
  historical_load_factor: z.number().min(0).max(100), expected_revenue_lift_pct: z.number(),
  mape: z.number().nonnegative(), capacity: z.number().positive(),
});
export type PricingRow = z.infer<typeof pricingRowSchema>;
export const pricingDataSchema = z.object({ updated_at: z.string(), rows: z.array(pricingRowSchema).min(1) });
export const sampleRows: PricingRow[] = ['LHR → JFK', 'LHR → DXB', 'LGW → BCN', 'LHR → SIN', 'LHR → CDG', 'LGW → FCO'].flatMap((route, r) =>
  ['Economy', 'Premium Economy', 'Business'].flatMap((cabin, c) => horizons.map((horizon, h) => {
    const fare = [485, 390, 145, 620, 125, 170][r] ?? 300;
    const adjustment = [1.09, 1.07, .95, 1.12, 1.005, 1.06][r] ?? 1;
    return { id: `${r}-${c}-${h}`, route, destination: ['New York', 'Dubai', 'Barcelona', 'Singapore', 'Paris', 'Rome'][r] ?? '', cabin, horizon,
      current_fare: Math.round(fare * ([1, 1.8, 4.2][c % 3] ?? 1) * (1.15 - h * .075)),
      recommended_fare: Math.round(fare * ([1, 1.8, 4.2][c % 3] ?? 1) * (1.15 - h * .075) * (adjustment + c * .006)),
      price_elasticity: -Number((.82 + r * .07 - c * .09 + h * .035).toFixed(2)),
      forecast_load_factor: 87.6 - r * .65 + c * .8 - h * .1,
      historical_load_factor: 79.1 - r * .45 + c * .5,
      expected_revenue_lift_pct: 9.8 - r * .8 + c * .5 - h * .3,
      mape: 5.8 + r * .22 - c * .1 + h * .08, capacity: [220, 42, 48][c] ?? 220 };
  })));
export const sampleData = { updated_at: '2026-12-05T18:00:00Z', rows: sampleRows };
export function filterRows(rows: PricingRow[], route: string, cabin: string, horizon: string) {
  return rows.filter(row => (route === 'All Routes' || row.route === route) && (cabin === 'All Cabins' || row.cabin === cabin) && row.horizon === horizon);
}
export function mean(rows: PricingRow[], key: keyof PricingRow) {
  return rows.length ? rows.reduce((sum, row) => sum + Number(row[key]), 0) / rows.length : 0;
}
export function simulate(rows: PricingRow[], adjustment: number, competitor: number) {
  const multiplier = 1 + Math.min(25, Math.max(-20, adjustment)) / 100;
  const competitorIndex = Math.min(1.15, Math.max(.85, competitor));
  let bookings = 0, capacity = 0, revenue = 0, baseline = 0;
  for (const row of rows) {
    const base = row.capacity * row.historical_load_factor / 100;
    const demand = Math.min(row.capacity, base * Math.exp(row.price_elasticity * (multiplier - 1) - 2.5 * (multiplier - 1) ** 2 + .7 * (competitorIndex - 1)));
    bookings += demand; capacity += row.capacity; revenue += demand * row.current_fare * multiplier; baseline += base * row.current_fare;
  }
  return { bookings: Math.round(bookings), loadFactor: capacity ? bookings / capacity * 100 : 0, revenue, impact: baseline ? (revenue / baseline - 1) * 100 : 0, netImpact: revenue - baseline };
}
export function forecast(rows: PricingRow[]) {
  const current = mean(rows, 'current_fare'), recommended = mean(rows, 'recommended_fare');
  return Array.from({ length: 19 }, (_, i) => {
    const days = 90 - i * 5;
    const shape = .78 + .26 * Math.pow(i / 18, 1.65) + .025 * Math.sin(i * .8);
    const p50 = recommended * shape;
    const spread = recommended * (.075 + days / 900);
    return { days, historical: Math.round(current * (shape - .015 + .015 * Math.cos(i))), p50: Math.round(p50), band: [Math.round(p50 - spread), Math.round(p50 + spread)] };
  });
}
export function revenueCurve(rows: PricingRow[], competitor = 1) {
  return Array.from({ length: 46 }, (_, i) => {
    const multiplier = Number((.8 + i * .01).toFixed(2));
    const result = simulate(rows, (multiplier - 1) * 100, competitor);
    return { multiplier, demand: result.bookings, revenue: Math.round(result.revenue) };
  });
}
export const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
export function recommendation(row: PricingRow) {
  const change = row.recommended_fare / row.current_fare - 1;
  return change > .02 ? 'Increase' : change < -.02 ? 'Discount' : 'Hold';
}
