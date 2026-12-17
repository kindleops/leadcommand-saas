import { describe, it, expect } from 'vitest';
import { eligibility } from '../../src/demos/CampaignDemo';
import { LEADS, STAGES } from '../../src/data/demo';

describe('campaign eligibility waterfall (demo)', () => {
  it('accounts for every record', () => {
    const { rows, eligible } = eligibility(10_000);
    expect(rows.reduce((s, r) => s + r.n, 0) + eligible).toBe(10_000);
    expect(eligible).toBeLessThan(10_000);
  });
});

describe('synthetic demo data', () => {
  it('uses only non-dialable 555 numbers', () => {
    const areaCodes = LEADS.flatMap((l) => JSON.stringify(l).match(/\((\d{3})\)/g) ?? []);
    expect(areaCodes.length).toBeGreaterThan(0);
    for (const a of areaCodes) expect(a).toBe('(555)');
  });
  it('models the ten-stage lifecycle', () => {
    expect(STAGES).toHaveLength(10);
  });
  it('includes an opted-out lead to exercise suppression guards', () => {
    expect(LEADS.some((l) => l.contact === 'opted_out')).toBe(true);
  });
});
