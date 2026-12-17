import { describe, it, expect } from 'vitest';
import { buildKb, answerDeterministic, HANDOFF } from '../../worker/knowledge';
import { figuresAreGrounded, kbDocument } from '../../worker/specialist-llm';
import { CAPABILITIES } from '../../src/config/capabilities';

const kb = buildKb();
const corpus = kbDocument(kb);

describe('knowledge base boundaries', () => {
  it('only publishes production and rolling-out capabilities', () => {
    for (const c of CAPABILITIES) expect(['production', 'rollout']).toContain(c.status);
  });
  it('never mentions shadow-mode or internal-only work', () => {
    expect(corpus).not.toMatch(/shadow mode|shadow-mode|mock data|internal only/i);
  });
  it('never includes evidence paths or internal systems', () => {
    expect(corpus).not.toMatch(/apps\/|supabase|discord|evidence:/i);
  });
  it('labels pricing as proposed', () => {
    expect(corpus).toMatch(/proposed/i);
  });
});

describe('deterministic specialist', () => {
  const ask = (q: string) => answerDeterministic(kb, q);
  it('answers pricing questions from the plan config', () => {
    const r = ask('How much does the Scale plan cost?');
    expect(r.grounded).toBe(true);
    expect(r.answer).toContain('$499');
    expect(r.answer).toMatch(/proposed/i);
  });
  it('is honest about unsupported features', () => {
    expect(ask('Do you include skip tracing?').answer).toMatch(/does not include skip tracing/i);
    expect(ask('Do you scrub against the DNC registry?').answer).toMatch(/not today/i);
    expect(ask('Can it do ringless voicemail or direct mail?').answer).toMatch(/not supported/i);
  });
  it('answers compliance questions', () => {
    const r = ask('How do you handle STOP replies and quiet hours?');
    expect(r.answer).toMatch(/8 AM and 9 PM/);
  });
  it('hands off when it has no verified answer', () => {
    const r = ask('What is the capital of Mongolia?');
    expect(r.grounded).toBe(false);
    expect(r.answer).toBe(HANDOFF);
  });
  it('always cites a page for grounded answers', () => {
    const r = ask('Is there a mobile app?');
    expect(r.sources.length).toBeGreaterThan(0);
    expect(r.sources[0]!.url.startsWith('/')).toBe(true);
  });
});

describe('figure grounding check', () => {
  it('accepts figures present in the knowledge base', () => {
    expect(figuresAreGrounded('Scale is $499 per month (proposed).', corpus)).toBe(true);
  });
  it('rejects invented figures', () => {
    expect(figuresAreGrounded('Scale is $399 per month.', corpus)).toBe(false);
    expect(figuresAreGrounded('Replies improve 37% on average.', corpus)).toBe(false);
  });
});
