import { db } from './db.js';
import { computeHash } from './hashchain.js';

export function seedData(force = false) {
  const existing = db.prepare('SELECT COUNT(*) as count FROM owners').get() as { count: number };
  if (existing.count > 0 && !force) return;

  const now = new Date().toISOString();

  // 1. Owner: Ramesh (Tailor) - ensure owner 1 exists or use existing
  let ownerId = 1;
  const existingOwner = db.prepare('SELECT id FROM owners WHERE id = 1').get() as { id: number } | undefined;
  if (!existingOwner) {
    const ownerStmt = db.prepare('INSERT INTO owners (id, name, trade, language, created_at) VALUES (1, ?, ?, ?, ?)');
    ownerStmt.run('Ramesh', 'tailor', 'hi-IN', now);
  }

  // 2. Customers: Sharma ji, Gupta ji, Rahul
  const custStmt = db.prepare('INSERT INTO customers (owner_id, name, phone, language, created_at) VALUES (?, ?, ?, ?, ?)');
  const sharmaId = Number(custStmt.run(ownerId, 'Sharma ji', '9876543210', 'hi-IN', now).lastInsertRowid);
  const guptaId = Number(custStmt.run(ownerId, 'Gupta ji', '9876543211', 'hi-IN', now).lastInsertRowid);
  const rahulId = Number(custStmt.run(ownerId, 'Rahul', '9876543212', 'hi-IN', now).lastInsertRowid);

  // 3. Commitments
  // Acknowledged: Sharma ji (2000 total, 1000 adv, bal 1000)
  const c1Stmt = db.prepare(`
    INSERT INTO commitments (owner_id, customer_id, customer_name, item, total_amount, advance_paid, balance, delivery_date, status, current_version, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'acknowledged', 2, ?, ?)
  `);
  const c1Id = Number(c1Stmt.run(ownerId, sharmaId, 'Sharma ji', '2 Kurte', 2000, 1000, 1000, '2026-12-05', now, now).lastInsertRowid);

  const c1p1 = { customer: 'Sharma ji', total: 2000, advance: 1000, balance: 1000, delivery: '2026-12-05' };
  const h1_1 = computeHash('GENESIS', c1p1, '', now);
  const c1p2 = { acknowledged: true, note: 'Both agreed' };
  const h1_2 = computeHash(h1_1, c1p2, '', now);

  const evStmt = db.prepare(`
    INSERT INTO events (commitment_id, version, type, actor, payload_json, prev_hash, hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  evStmt.run(c1Id, 1, 'created', 'owner', JSON.stringify(c1p1), 'GENESIS', h1_1, now);
  evStmt.run(c1Id, 2, 'acknowledged', 'customer', JSON.stringify(c1p2), h1_1, h1_2, now);

  // Shared: Gupta ji (5000 total, 2000 adv, bal 3000)
  const c2Stmt = db.prepare(`
    INSERT INTO commitments (owner_id, customer_id, customer_name, item, total_amount, advance_paid, balance, delivery_date, status, current_version, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'shared', 1, ?, ?)
  `);
  const c2Id = Number(c2Stmt.run(ownerId, guptaId, 'Gupta ji', 'Sherwani', 5000, 2000, 3000, '2026-12-10', now, now).lastInsertRowid);
  const c2p1 = { customer: 'Gupta ji', total: 5000, advance: 2000, balance: 3000, delivery: '2026-12-10' };
  const h2_1 = computeHash('GENESIS', c2p1, '', now);
  evStmt.run(c2Id, 1, 'created', 'owner', JSON.stringify(c2p1), 'GENESIS', h2_1, now);

  // Disputed: Sharma ji (3000 total)
  const c3Stmt = db.prepare(`
    INSERT INTO commitments (owner_id, customer_id, customer_name, item, total_amount, advance_paid, balance, delivery_date, status, current_version, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'disputed', 2, ?, ?)
  `);
  const c3Id = Number(c3Stmt.run(ownerId, sharmaId, 'Sharma ji', 'Coat Pant', 3000, 500, 2500, '2026-12-08', now, now).lastInsertRowid);
  const c3p1 = { customer: 'Sharma ji', total: 3000, advance: 500, balance: 2500 };
  const h3_1 = computeHash('GENESIS', c3p1, '', now);
  const c3p2 = { dispute_reason: 'Advance was 1500, not 500' };
  const h3_2 = computeHash(h3_1, c3p2, '', now);
  evStmt.run(c3Id, 1, 'created', 'owner', JSON.stringify(c3p1), 'GENESIS', h3_1, now);
  evStmt.run(c3Id, 2, 'disputed', 'customer', JSON.stringify(c3p2), h3_1, h3_2, now);

  db.prepare(`
    INSERT INTO disputes (commitment_id, status, owner_version_json, customer_version_json, created_at)
    VALUES (?, 'open', ?, ?, ?)
  `).run(c3Id, JSON.stringify(c3p1), JSON.stringify({ ...c3p1, advance: 1500, balance: 1500 }), now);

  // 4. Dependency: Brake pad for Rahul's Splendor
  const depStmt = db.prepare(`
    INSERT INTO dependencies (owner_id, name, kind, status, expected_date, supplier, created_at)
    VALUES (?, ?, 'part', 'needed', '2026-12-04', 'Super Spares', ?)
  `);
  const depId = Number(depStmt.run(ownerId, 'Brake pad', now).lastInsertRowid);

  // 5. Asset & ServiceDNA entry for Rahul's Splendor
  const assetStmt = db.prepare(`
    INSERT INTO assets (owner_id, customer_id, kind, label, notes, created_at)
    VALUES (?, ?, 'vehicle', 'Splendor Plus', 'Black & Silver, KA-01-AB-1234', ?)
  `);
  const assetId = Number(assetStmt.run(ownerId, rahulId, now).lastInsertRowid);

  db.prepare(`
    INSERT INTO service_entries (asset_id, date, work_done, parts, cost, notes, next_service_due, created_at)
    VALUES (?, '2026-11-20', 'Chain set badla, engine oil change', 'Rolon Chain, Castrol Oil', 1800, 'All bolts tightened', '2027-02-20', ?)
  `).run(assetId, now);

  // 6. Guest token for c2Id: fixed demo token only when DEMO_MODE=true, otherwise random
  const isDemo = process.env.DEMO_MODE !== 'false';
  const token = isDemo ? 'demo-gupta-token' : crypto.randomUUID().replace(/-/g, '');
  db.prepare(`
    INSERT INTO guest_tokens (token, scope_type, scope_id, created_at)
    VALUES (?, 'commitment', ?, ?)
  `).run(token, c2Id, now);

  console.log('Database seeded with demo data successfully.');
}
