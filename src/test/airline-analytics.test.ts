import { describe, expect, it } from 'vitest';
import { filterRows, horizons, pricingDataSchema, revenueCurve, sampleData, simulate } from '@/lib/airline-analytics';
describe('Pricing analytics rules', () => {
  it('supports all three specified booking horizons', () => { expect(horizons).toEqual(['0–7 Days', '8–30 Days', '31–90 Days']); });
  it('filters route, cabin, and booking horizon together', () => {
    const rows = filterRows(sampleData.rows, 'LHR → JFK', 'Economy', '0–7 Days');
    expect(rows).toHaveLength(1); expect(rows[0]?.route).toBe('LHR → JFK'); expect(rows[0]?.cabin).toBe('Economy'); expect(rows[0]?.horizon).toBe('0–7 Days');
  });
  it('constrains price adjustment to -20 percent', () => { expect(simulate(sampleData.rows, -50, 1)).toEqual(simulate(sampleData.rows, -20, 1)); });
  it('constrains price adjustment to +25 percent', () => { expect(simulate(sampleData.rows, 50, 1)).toEqual(simulate(sampleData.rows, 25, 1)); });
  it('constrains competitor index to 0.85', () => { expect(simulate(sampleData.rows, 0, .5)).toEqual(simulate(sampleData.rows, 0, .85)); });
  it('constrains competitor index to 1.15', () => { expect(simulate(sampleData.rows, 0, 2)).toEqual(simulate(sampleData.rows, 0, 1.15)); });
  it('returns baseline revenue and load at unchanged fares and market parity', () => {
    const row = sampleData.rows[0]; if (!row) throw new Error('Missing sample');
    const result = simulate([row], 0, 1); expect(result.impact).toBeCloseTo(0); expect(result.loadFactor).toBeCloseTo(row.historical_load_factor); expect(result.revenue).toBeCloseTo(row.capacity * row.historical_load_factor / 100 * row.current_fare);
  });
  it('produces fare tiers from 0.80x to 1.25x', () => { const curve = revenueCurve(sampleData.rows); expect(curve[0]?.multiplier).toBe(.8); expect(curve.at(-1)?.multiplier).toBe(1.25); });
  it('recalculates demand with route elasticity', () => {
    const row = sampleData.rows[0]; if (!row) throw new Error('Missing sample');
    expect(simulate([{ ...row, price_elasticity: -2 }], 20, 1).bookings).toBeLessThan(simulate([{ ...row, price_elasticity: -.5 }], 20, 1).bookings);
  });
  it('validates sample file shape and rejects unavailable data', () => { expect(pricingDataSchema.safeParse(sampleData).success).toBe(true); expect(pricingDataSchema.safeParse({ rows: [] }).success).toBe(false); });
});
