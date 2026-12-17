import { describe, it, expect } from 'vitest';
import { eligibility } from '../../src/demos/CampaignDemo';
import { DATASETS } from '../../src/demos/data';
import { REAL_ESTATE } from '../../src/demos/data/real-estate';

describe('campaign eligibility waterfall (demo)', () => {
  it('accounts for every record in every industry', () => {
    for (const d of Object.values(DATASETS)) {
      const { rows, eligible } = eligibility(10_000, d.campaign.exclusions);
      expect(rows.reduce((s, r) => s + r.n, 0) + eligible).toBe(10_000);
      expect(eligible).toBeLessThan(10_000);
    }
  });
});

describe.each(Object.entries(DATASETS))('synthetic demo data: %s', (_id, d) => {
  it('uses only non-dialable 555 numbers', () => {
    const areaCodes = JSON.stringify(d).match(/\((\d{3})\)/g) ?? [];
    expect(areaCodes.length).toBeGreaterThan(0);
    for (const a of areaCodes) expect(a).toBe('(555)');
  });
  it('uses only reserved example email domains', () => {
    for (const m of JSON.stringify(d).match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? []) expect(m).toMatch(/@example\.com$/);
  });
  it('places every record on a stage that exists in its vertical', () => {
    const codes = new Set(d.vertical.stages.map((s) => s.code));
    for (const r of d.records) expect(codes.has(r.stage), `${r.id} → ${r.stage}`).toBe(true);
  });
  it('includes an opted-out record and an opt-out scenario to exercise guards', () => {
    expect(d.records.some((r) => r.contact === 'opted_out')).toBe(true);
    expect(d.scenarios.some((s) => s.guard)).toBe(true);
  });
  it('has suggestions only for real stages and tasks only for real records', () => {
    const codes = new Set(d.vertical.stages.map((s) => s.code));
    for (const k of Object.keys(d.suggestions)) expect(codes.has(k), k).toBe(true);
    const ids = new Set(d.records.map((r) => r.id));
    for (const t of d.tasks) expect(ids.has(t.lead), t.id).toBe(true);
  });
  it('can fill every template variable from the sample contact', () => {
    for (const t of d.vertical.templates) {
      for (const [, k] of t.body.matchAll(/\{(\w+)\}/g)) expect(d.campaign.sample[k!], `${t.id}: {${k}}`).toBeDefined();
    }
  });
});

describe('real estate demo', () => {
  it('models the ten-stage lifecycle', () => {
    expect(REAL_ESTATE.vertical.stages).toHaveLength(10);
  });
});
