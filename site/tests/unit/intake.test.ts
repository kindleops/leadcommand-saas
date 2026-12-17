import { describe, it, expect } from 'vitest';
import { validateIntake, isHoneypotTripped, issueFormToken, checkFormToken, hashIp } from '../../worker/intake';

const base = { kind: 'access', name: 'Jordan Reyes', email: 'jordan@example.com', company: 'Example Acquisitions' };

describe('validateIntake', () => {
  it('accepts a valid founding-access request', () => {
    const r = validateIntake(base);
    expect(r.ok).toBe(true);
  });
  it('rejects unknown form kinds', () => {
    const r = validateIntake({ ...base, kind: 'admin' });
    expect(r.ok).toBe(false);
  });
  it('requires a company for access requests', () => {
    const r = validateIntake({ ...base, company: '' });
    expect(r.ok === false && r.errors.company).toBeTruthy();
  });
  it('rejects malformed email', () => {
    const r = validateIntake({ ...base, email: 'not-an-email' });
    expect(r.ok === false && r.errors.email).toBeTruthy();
  });
  it('requires a message for contact requests', () => {
    expect(validateIntake({ kind: 'contact', name: 'A B', email: 'a@b.co', message: 'hi' }).ok).toBe(false);
    expect(validateIntake({ kind: 'contact', name: 'A B', email: 'a@b.co', message: 'Tell me more about pricing.' }).ok).toBe(true);
  });
  it('rejects values outside option lists', () => {
    const r = validateIntake({ ...base, team_size: '9000' });
    expect(r.ok === false && r.errors.team_size).toBeTruthy();
  });
  it('truncates nothing silently: over-long fields are rejected', () => {
    const r = validateIntake({ ...base, name: 'x'.repeat(500) });
    expect(r.ok).toBe(false);
  });
  it('rejects link spam in messages', () => {
    const r = validateIntake({ kind: 'contact', name: 'A B', email: 'a@b.co', message: 'http://a.co http://b.co http://c.co http://d.co' });
    expect(r.ok).toBe(false);
  });
});

describe('honeypot', () => {
  it('trips only when the hidden field is filled', () => {
    expect(isHoneypotTripped({ website: '' })).toBe(false);
    expect(isHoneypotTripped({ website: 'http://spam' })).toBe(true);
  });
});

describe('form tokens', () => {
  const key = 'test-key';
  it('accepts a token after the minimum fill time', async () => {
    const t = await issueFormToken(key, 1_700_000_000_000);
    expect(await checkFormToken(key, t, 1_700_000_005_000)).toBe('ok');
  });
  it('flags submissions that are too fast', async () => {
    const t = await issueFormToken(key, 1_700_000_000_000);
    expect(await checkFormToken(key, t, 1_700_000_001_000)).toBe('too_fast');
  });
  it('expires old tokens', async () => {
    const t = await issueFormToken(key, 1_700_000_000_000);
    expect(await checkFormToken(key, t, 1_700_000_000_000 + 3 * 3600_000)).toBe('expired');
  });
  it('rejects tampered or foreign tokens', async () => {
    const t = await issueFormToken(key, 1_700_000_000_000);
    expect(await checkFormToken('other-key', t, 1_700_000_005_000)).toBe('invalid');
    expect(await checkFormToken(key, t.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A')), 1_700_000_005_000)).toBe('invalid');
    expect(await checkFormToken(key, undefined)).toBe('invalid');
  });
});

describe('hashIp', () => {
  it('is stable, salted, and does not contain the IP', async () => {
    const a = await hashIp('203.0.113.7', 's1');
    expect(a).toBe(await hashIp('203.0.113.7', 's1'));
    expect(a).not.toBe(await hashIp('203.0.113.7', 's2'));
    expect(a).not.toContain('203');
  });
});

describe('industry field', () => {
  it('accepts every vertical id plus other, and nothing else', async () => {
    const { INDUSTRY_OPTIONS } = await import('../../worker/intake');
    const { VERTICALS } = await import('../../src/verticals');
    expect([...INDUSTRY_OPTIONS].sort()).toEqual([...VERTICALS.map((v) => v.id), 'other'].sort());
    for (const id of INDUSTRY_OPTIONS) expect(validateIntake({ ...base, industry: id }).ok).toBe(true);
    const bad = validateIntake({ ...base, industry: 'crypto' });
    expect(bad.ok).toBe(false);
  });
  it('is optional', () => {
    expect(validateIntake({ ...base, industry: '' }).ok).toBe(true);
  });
});
