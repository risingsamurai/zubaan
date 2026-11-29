import { db } from './db.js';
import { numberToHindiWords } from '@zubaan/shared';

export interface ProposalPayload {
  kind?: string;
  customer_name?: string;
  total_amount?: number;
  advance_paid?: number;
  balance?: number;
  payment_due_date?: string;
  delivery_date?: string;
  amount?: number;
  commitment_id?: number;
  specification?: string;
  dependency_name?: string;
  expected_date?: string;
  work?: string;
  estimate?: number;
  overpayment?: number;
  [key: string]: unknown;
}

export function generateReadbackText(kind: string, payload: ProposalPayload): string {
  switch (kind) {
    case 'order.new': {
      const cust = payload.customer_name || 'Customer';
      const totalWords = payload.total_amount != null ? numberToHindiWords(payload.total_amount) : '';
      const advWords = payload.advance_paid != null ? numberToHindiWords(payload.advance_paid) : '';
      const balWords = payload.balance != null ? numberToHindiWords(payload.balance) : '';
      const dateStr = payload.delivery_date
        ? `Delivery ${payload.delivery_date}.`
        : payload.payment_due_date
        ? `Paisa dene ki tareekh ${payload.payment_due_date}.`
        : '';
      return `${cust}. Total ${totalWords}. Advance ${advWords}. Baaki ${balWords}. ${dateStr} Sahi hai?`.trim();
    }
    case 'order.payment': {
      const cust = payload.customer_name || 'Customer';
      const amtWords = payload.amount != null ? numberToHindiWords(payload.amount) : '';
      if (payload.overpayment && payload.overpayment > 0) {
        const overWords = numberToHindiWords(payload.overpayment);
        return `Dhyan dein: payment baaki balance se ${overWords} zyada hai. ${cust} ne kul ${amtWords} diye. Kya yeh overpayment confirm karein?`;
      }
      return `${cust} ne ${amtWords} diye. Jama karein?`;
    }
    case 'order.date': {
      const cust = payload.customer_name || 'Customer';
      return `${cust} ka delivery date ${payload.delivery_date || ''} kar rahe hain. Sahi hai?`;
    }
    case 'dep.delay': {
      return `${payload.dependency_name || 'Part'} nahi aaya, delay mark karein?`;
    }
    case 'dep.link': {
      return `${payload.dependency_name || 'Part'} add karein?`;
    }
    case 'dep.update': {
      return `${payload.dependency_name || 'Part'} ${payload.expected_date || ''} tak aayega, update karein?`;
    }
    default:
      return 'Kripya pushti karein. Sahi hai?';
  }
}

export function createProposal(ownerId: number, kind: string, payload: ProposalPayload) {
  const readbackText = generateReadbackText(kind, payload);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 60 * 1000).toISOString();

  const stmt = db.prepare(`
    INSERT INTO proposals (owner_id, kind, payload_json, readback_text, status, expires_at, created_at)
    VALUES (?, ?, ?, ?, 'pending', ?, ?)
  `);
  const info = stmt.run(ownerId, kind, JSON.stringify(payload), readbackText, expiresAt, now.toISOString());
  return {
    id: info.lastInsertRowid as number,
    kind,
    payload,
    readback_text: readbackText,
    status: 'pending',
    expires_at: expiresAt,
  };
}

export function getPendingProposal(ownerId: number) {
  const row = db.prepare(`
    SELECT * FROM proposals
    WHERE owner_id = ? AND status = 'pending'
    ORDER BY id DESC LIMIT 1
  `).get(ownerId) as { id: number; kind: string; payload_json: string; readback_text: string; expires_at: string } | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("UPDATE proposals SET status = 'expired', resolved_at = ? WHERE id = ?").run(
      new Date().toISOString(),
      row.id
    );
    return null;
  }
  return {
    ...row,
    payload: JSON.parse(row.payload_json),
  };
}
