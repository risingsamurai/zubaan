import { describe, it, expect } from 'vitest';
import { humanStepLabel as _hsl } from './commandText';
describe('humanStepLabel', () => {
  it('names the screen: "Opening Promise Ledger" while running, "opened" when done', () => {
    expect(_hsl('nav_open', { target: 'promise-ledger' }, false, 'en').label).toBe('Opening Promise Ledger');
    expect(_hsl('nav_open', { target: 'promise-ledger' }, true, 'en').label).toBe('Promise Ledger opened');
    expect(_hsl('nav_open', { target: 'chainmind' }, false, 'hi').label).toBe('ChainMind khol rahi hoon');
    expect(_hsl('read_daily_hisaab', {}, true, 'en').label).toBe('Accounts shown');
  });
});
