// server/slipMessages.ts — Apni Bhasha Part 1
// Writes bilingual (Hindi + English) slip summary messages for order lifecycle events.
// Templates are FIXED strings; amounts and dates are inserted by code from the DB.
// Numbers and dates are NEVER translated by an LLM.

import { db } from './db.js';

export type SlipKind = 'order.confirmed' | 'payment.received' | 'customer.reply';
export type SlipActor = 'owner' | 'customer' | 'system';

export interface SlipInput {
  ownerId: number;
  commitmentId?: number | null;
  actor: SlipActor;
  kind: SlipKind;
  /** Customer's own words when the slip records a customer reply. */
  originalText?: string | null;
  originalLang?: string | null;
  audioRecordingId?: number | null;
  eventId?: number | null;
  /** Values pulled from the DB row — never from LLM output. */
  data: {
    customer_name?: string;
    total_amount?: number;
    advance_paid?: number;
    balance?: number;
    delivery_date?: string | null;
    payment_due_date?: string | null;
    amount?: number;
    new_balance?: number;
    decision?: 'acknowledged' | 'disputed';
    note?: string;
  };
}

function inr(n: number | undefined | null): string {
  if (n == null || Number.isNaN(n)) return '0';
  return `₹${Number(n).toLocaleString('en-IN')}`;
}

function fmtDate(d?: string | null): string {
  return d || '';
}

/** Fixed bilingual templates. {placeholders} are filled by code only. */
export function slipTemplates(kind: SlipKind, d: SlipInput['data']): { hi: string; en: string } {
  const customer = d.customer_name || 'Customer';
  const total = inr(d.total_amount);
  const advance = inr(d.advance_paid);
  const balance = inr(d.balance ?? d.new_balance);
  const delivery = fmtDate(d.delivery_date);
  const due = fmtDate(d.payment_due_date);
  const amount = inr(d.amount);

  switch (kind) {
    case 'order.confirmed': {
      const hiParts = [
        `नया ऑर्डर पक्का हुआ — ${customer}: कुल ${total}`,
        d.advance_paid != null ? `, advance ${advance}` : '',
        `, baaki ${balance}`,
        delivery ? `, delivery ${delivery}` : '',
        due ? `, payment due ${due}` : '',
        '.',
      ];
      const enParts = [
        `New order confirmed — ${customer}: total ${total}`,
        d.advance_paid != null ? `, advance ${advance}` : '',
        `, balance ${balance}`,
        delivery ? `, delivery ${delivery}` : '',
        due ? `, payment due ${due}` : '',
        '.',
      ];
      return { hi: hiParts.join(''), en: enParts.join('') };
    }
    case 'payment.received': {
      const hi = `${customer} से ${amount} की payment मिली — baaki ${balance}.`;
      const en = `Payment of ${amount} received from ${customer} — balance ${balance}.`;
      return { hi, en };
    }
    case 'customer.reply': {
      if (d.decision === 'acknowledged') {
        return {
          hi: `${customer} ने ऑर्डर की पुष्टि की (haan).`,
          en: `${customer} confirmed the order.`,
        };
      }
      const note = d.note || '';
      return {
        hi: `${customer} ने आपत्ति जताई${note ? `: ${note}` : ''}.`,
        en: `${customer} raised a concern${note ? `: ${note}` : ''}.`,
      };
    }
  }
}

/** Insert one slip_messages row. Returns the new row id. */
export function writeSlipMessage(input: SlipInput): number {
  const { hi, en } = slipTemplates(input.kind, input.data);
  const now = new Date().toISOString();
  const info = db
    .prepare(`
      INSERT INTO slip_messages
        (owner_id, commitment_id, actor, kind, original_text, original_lang,
         text_hi, text_en, translation_method, audio_recording_id, event_id, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'template-hi-en', ?, ?, ?)
    `)
    .run(
      input.ownerId,
      input.commitmentId ?? null,
      input.actor,
      input.kind,
      input.originalText ?? null,
      input.originalLang ?? null,
      hi,
      en,
      input.audioRecordingId ?? null,
      input.eventId ?? null,
      now
    );
  return Number(info.lastInsertRowid);
}

export function getSlipMessages(commitmentId: number) {
  return db
    .prepare('SELECT * FROM slip_messages WHERE commitment_id = ? ORDER BY id ASC')
    .all(commitmentId);
}
