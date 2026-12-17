import { describe, it, expect } from 'vitest';
import { VERTICALS, INDUSTRY_MODULES, INDUSTRY_COPY, DEMO_VERTICALS, validateVertical, getVertical } from '../../src/verticals';
import { UNIVERSAL } from '../../src/config/universal';

describe('vertical configuration system', () => {
  it.each(VERTICALS.map((v) => [v.id, v] as const))('%s passes structural validation', (_id, v) => {
    expect(validateVertical(v)).toEqual([]);
  });

  it('has unique ids and page copy for every vertical', () => {
    const ids = VERTICALS.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(INDUSTRY_COPY[id], id).toBeDefined();
  });

  it('covers the twelve requested industries (enterprise is a segment page)', () => {
    for (const id of ['real-estate', 'home-services', 'marketing-agencies', 'automotive', 'solar', 'roofing', 'mortgage', 'insurance', 'b2b-sales', 'recruiting', 'professional-services']) {
      expect(getVertical(id), id).toBeDefined();
    }
  });

  it('marks only real estate as available', () => {
    expect(VERTICALS.filter((v) => v.status === 'available').map((v) => v.id)).toEqual(['real-estate']);
  });

  it('keeps the real estate configuration on the production ten-stage lifecycle', () => {
    expect(getVertical('real-estate')!.stages.map((s) => s.code)).toEqual([
      'ownership_confirmation', 'offer_interest', 'asking_price', 'property_condition', 'offer',
      'formal_contract', 'disposition', 'under_contract', 'prepared_to_close', 'closed',
    ]);
  });

  it('only describes property intelligence as an available industry module', () => {
    const available = Object.entries(INDUSTRY_MODULES).filter(([, m]) => m.status === 'available').map(([k]) => k);
    expect(available).toEqual(['property-intelligence']);
  });

  it('never advertises a "needed" integration as available', () => {
    for (const v of VERTICALS) for (const i of v.integrations) expect(['available', 'rollout', 'needed']).toContain(i.status);
  });

  it('gives every demo vertical a published config', () => {
    for (const id of DEMO_VERTICALS) expect(getVertical(id)?.status).not.toBe('planned');
  });

  it('marks the universal capabilities the product lacks as planned', () => {
    const planned = UNIVERSAL.filter((u) => u.status === 'planned').map((u) => u.id).sort();
    expect(planned).toEqual(['api', 'fields', 'pipelines', 'teams']);
  });
});

describe('validateVertical catches broken configs', () => {
  it('rejects unknown template stages and a missing opt-out rule', () => {
    const base = getVertical('solar')!;
    const broken = { ...base, templates: [{ ...base.templates[0]!, stage: 'nope' }], automations: base.automations.filter((a) => a.id !== 'opt-out') };
    const errs = validateVertical(broken);
    expect(errs.some((e) => e.includes('unknown stage nope'))).toBe(true);
    expect(errs.some((e) => e.includes('opt-out'))).toBe(true);
  });
});
