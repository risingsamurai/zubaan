// server/connections.test.ts — Phase 4: confirmed voice writes land where the linked module reads them.
// Each test: create a proposal (as voice does) -> confirm it (as "haan" does) -> read the table the module uses.
import { describe, it, expect, beforeAll } from 'vitest';
import { db, initDb } from './db.js';
import { seedData } from './seed.js';
import { createProposal } from './assistant.js';
import { executeProposal } from './routes/api.js';

const OWNER = 1;

function confirm(kind: string, payload: Record<string, unknown>) {
  const p = createProposal(OWNER, kind, payload as any, 'hi') as any;
  return executeProposal(Number(p.id), OWNER) as any;
}

describe('Module connections through orders', () => {
  let commId: number;
  let customerId: number | null;

  beforeAll(() => {
    initDb();
    seedData();
    const c = db.prepare("SELECT id, customer_id FROM commitments WHERE owner_id = ? ORDER BY id LIMIT 1").get(OWNER) as any;
    commId = c.id;
    customerId = c.customer_id;
  });

  it('dep.link with an order links the part to that order (ChainMind <-> order)', () => {
    confirm('dep.link', { dependency_name: 'conn test glass', commitment_id: commId });
    const linked = db.prepare(`
      SELECT d.name FROM dependencies d JOIN dependency_links dl ON dl.dependency_id = d.id
      WHERE dl.commitment_id = ? AND d.name = 'conn test glass'
    `).get(commId);
    expect(linked).toBeTruthy();
  });

  it('dep.link without an order still adds the part (old behaviour), unlinked', () => {
    confirm('dep.link', { dependency_name: 'conn test loose part' });
    const dep = db.prepare("SELECT id FROM dependencies WHERE name = 'conn test loose part'").get() as any;
    expect(dep).toBeTruthy();
    expect(db.prepare('SELECT 1 FROM dependency_links WHERE dependency_id = ?').get(dep.id)).toBeUndefined();
  });

  it('dep.delay marks the linked part delayed (ChainMind -> FutureSight input)', () => {
    confirm('dep.delay', { dependency_name: 'conn test glass' });
    const dep = db.prepare("SELECT status FROM dependencies WHERE name = 'conn test glass'").get() as any;
    expect(dep.status).toBe('delayed');
  });

  it('service.add writes a real service entry under the customer asset (ServiceDNA <-> order)', () => {
    const cust = db.prepare('SELECT customer_name FROM commitments WHERE id = ?').get(commId) as any;
    const before = (db.prepare('SELECT COUNT(*) as c FROM service_entries').get() as any).c;
    const res = confirm('service.add', { customer_name: cust.customer_name, details: 'conn test oil change', amount: 450 });
    const after = (db.prepare('SELECT COUNT(*) as c FROM service_entries').get() as any).c;
    expect(after).toBe(before + 1);
    const row = db.prepare(`
      SELECT se.work_done, se.cost, a.customer_id FROM service_entries se JOIN assets a ON a.id = se.asset_id
      WHERE se.work_done = 'conn test oil change'
    `).get() as any;
    expect(row.cost).toBe(450);
    expect(row.customer_id).toBe(customerId);
    expect(res.asset_id).toBeTruthy();
  });

  it('spec.create attaches the spec to the named customer order (VisualPromise <-> order)', () => {
    const cust = db.prepare('SELECT customer_name FROM commitments WHERE id = ?').get(commId) as any;
    confirm('spec.create', { customer_name: cust.customer_name, specification: 'conn test blue collar' });
    const spec = db.prepare("SELECT commitment_id FROM specs WHERE title = 'conn test blue collar'").get() as any;
    // Latest order for that customer name
    const latest = db.prepare('SELECT id FROM commitments WHERE owner_id = ? AND customer_name LIKE ? ORDER BY id DESC LIMIT 1')
      .get(OWNER, `%${String(cust.customer_name).replace(/\s+ji$/i, '')}%`) as any;
    expect(spec.commitment_id).toBe(latest.id);
  });
});
