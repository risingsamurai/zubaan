// server/brain/executor.ts — Execution engine for LLM plans with grounding, number cross-checks & safety

import { db } from '../db.js';
import { parseNumbers, parseDates, type Plan, type PlanStep } from '@zubaan/shared';
import { createProposal, generateReadbackText, normalizeReadbackLang } from '../assistant.js';
import { executeSlipTool, SLIP_TOOLS } from './slipTools.js';

export interface PlanExecContext {
  language?: string | null;
  selectedCommitmentId?: number | null;
}

export interface ExecutionResult {
  step: PlanStep;
  success: boolean;
  action_type: 'read' | 'write' | 'nav' | 'ui';
  executed_immediately: boolean;
  result_data?: any;
  spoken_reply?: string;
  proposal?: any;
  number_mismatch?: {
    code_numbers: number[];
    model_number: number;
    notice: string;
  };
  error?: string;
}

export interface PlanExecutionReport {
  results: ExecutionResult[];
  overall_reply: string;
  proposals_created: number;
  has_clarification: boolean;
  clarification?: { question: string; options: string[] } | null;
}

export function executePlan(
  plan: Plan,
  rawUtterance: string,
  ownerId: number = 1,
  execCtx?: PlanExecContext
): PlanExecutionReport {
  const report: PlanExecutionReport = {
    results: [],
    overall_reply: plan.reply_hint || 'Aadesh poora kiya',
    proposals_created: 0,
    has_clarification: !!plan.needs_clarification,
    clarification: plan.needs_clarification,
  };

  // If clarification requested by LLM, return immediately without executing actions
  if (plan.needs_clarification) {
    report.overall_reply = plan.needs_clarification.question;
    return report;
  }

  // Grounding Step 1: Deterministic number extraction from raw speech
  const parsedCodeNumbers = parseNumbers(rawUtterance);
  const codeNumbers = parsedCodeNumbers.map((n) => n.value);

  // Grounding Step 2: Deterministic date parsing from raw speech
  const parsedDates = parseDates(rawUtterance);

  const planLang = normalizeReadbackLang(execCtx?.language || plan.language);
  const ownerLang: 'hi' | 'en' = planLang === 'en' ? 'en' : 'hi';
  const slipSpoken: string[] = [];

  for (const step of plan.steps) {
    const tool = step.tool.toLowerCase().trim();
    const args = (step.args || {}) as Record<string, any>;

    // ── 0. BAATCHEET SLIP READ TOOLS (JSON from DB, spoken in owner language) ──
    if (SLIP_TOOLS.has(tool)) {
      const res = executeSlipTool(tool, args, {
        ownerId,
        ownerLang,
        selectedCommitmentId: execCtx?.selectedCommitmentId ?? null,
      });
      if (res) {
        report.results.push({
          step,
          success: true,
          action_type: 'read',
          executed_immediately: true,
          result_data: res.result_data,
          spoken_reply: res.spoken_reply,
        });
        if (res.spoken_reply) slipSpoken.push(res.spoken_reply);
      } else {
        report.results.push({ step, success: false, action_type: 'read', executed_immediately: false, error: `Unsupported slip tool "${tool}"` });
      }
      continue;
    }

    // ── 1. WRITE ACTIONS (Always create proposals, never direct db write) ──
    if (tool === 'order_create') {
      let totalAmount = Number(args.total || args.total_amount || 0);
      let advancePaid = Number(args.advance || args.advance_paid || 0);
      let mismatchNotice: any = undefined;

      // Cross-check with deterministic parser
      if (codeNumbers.length > 0 && !codeNumbers.includes(totalAmount)) {
        mismatchNotice = {
          code_numbers: codeNumbers,
          model_number: totalAmount,
          notice: `Check: Rs ${codeNumbers[0].toLocaleString('en-IN')} (code) vs Rs ${totalAmount.toLocaleString('en-IN')} (model)`,
        };
        // Prefer deterministic code parser
        totalAmount = codeNumbers[0];
        if (codeNumbers.length > 1) {
          advancePaid = codeNumbers[1];
        }
      }

      // Grounding Step 2: Deterministic date parsing from raw speech
      const parsedDates = parseDates(rawUtterance);
      const deliveryParsed = parsedDates.find((d) => d.type === 'delivery' || d.type === 'general');
      const paymentParsed = parsedDates.find((d) => d.type === 'payment');

      const balance = Math.max(0, totalAmount - advancePaid);
      const deliveryDate = deliveryParsed?.date || args.delivery_date || null;
      const paymentDueDate = paymentParsed?.date || args.payment_due_date || null;
      const customerName = args.customer_name || 'Grahak';
      const item = args.item || 'Samaan';

      const payload = {
        customer_name: customerName,
        total_amount: totalAmount,
        advance_paid: advancePaid,
        balance,
        delivery_date: deliveryDate,
        payment_due_date: paymentDueDate,
        item,
      };

      const proposal = createProposal(ownerId, 'order.new', payload, planLang);
      report.proposals_created++;

      report.results.push({
        step,
        success: true,
        action_type: 'write',
        executed_immediately: false,
        proposal,
        spoken_reply: proposal.readback_text,
        number_mismatch: mismatchNotice,
      });
      continue;
    }

    if (tool === 'payment_record' || tool === 'order_record_payment') {
      let amount = Number(args.amount || 0);
      let mismatchNotice: any = undefined;

      if (codeNumbers.length > 0 && !codeNumbers.includes(amount)) {
        mismatchNotice = {
          code_numbers: codeNumbers,
          model_number: amount,
          notice: `Check: Rs ${codeNumbers[0].toLocaleString('en-IN')} (code) vs Rs ${amount.toLocaleString('en-IN')} (model)`,
        };
        amount = codeNumbers[0];
      }

      const payload = {
        customer_name: args.customer_name || 'Grahak',
        amount,
      };

      const proposal = createProposal(ownerId, 'order.payment', payload, planLang);
      report.proposals_created++;

      report.results.push({
        step,
        success: true,
        action_type: 'write',
        executed_immediately: false,
        proposal,
        spoken_reply: proposal.readback_text,
        number_mismatch: mismatchNotice,
      });
      continue;
    }

    if (tool === 'dependency_add') {
      const parsedDates = parseDates(rawUtterance);
      const deliveryParsed = parsedDates.find((d) => d.type === 'delivery' || d.type === 'general');

      const payload = {
        dependency_name: args.name || args.stage || 'Part',
        expected_date: deliveryParsed?.date || args.expected_date || null,
        supplier: args.supplier || null,
        delay_days: args.delay_days ? Number(args.delay_days) : null,
      };

      const proposal = createProposal(ownerId, 'dep.link', payload, planLang);
      report.proposals_created++;

      report.results.push({
        step,
        success: true,
        action_type: 'write',
        executed_immediately: false,
        proposal,
        spoken_reply: proposal.readback_text,
      });
      continue;
    }

    // ── 2. READ ACTIONS (Strictly isolated by owner_id) ──
    if (tool === 'read_business_query' || tool === 'read_balance_summary') {
      const queryType = args.query_type || 'total_receivable';
      const customerName = args.customer_name;

      if (customerName) {
        // Query specific customer balance
        const row = db
          .prepare(`
            SELECT customer_name, SUM(balance) as total_bal, COUNT(*) as count
            FROM commitments
            WHERE owner_id = ? AND customer_name LIKE ? AND status != 'delivered' AND status != 'draft'
          `)
          .get(ownerId, `%${customerName}%`) as any;

        const bal = row?.total_bal || 0;
        const spoken = bal > 0
          ? `${row.customer_name || customerName} ka kul ${bal.toLocaleString('en-IN')} rupaye baaki hai.`
          : `${customerName} ka koi baaki hisaab nahi hai.`;

        report.results.push({
          step,
          success: true,
          action_type: 'read',
          executed_immediately: true,
          result_data: { balance: bal, customer: customerName },
          spoken_reply: spoken,
        });
        report.overall_reply = spoken;
      } else {
        // Query total business receivable
        const row = db
          .prepare(`
            SELECT SUM(balance) as total_bal, COUNT(*) as count
            FROM commitments
            WHERE owner_id = ? AND status != 'draft'
          `)
          .get(ownerId) as any;

        const total = row?.total_bal || 0;
        const spoken = `Kul baaki hisaab ${total.toLocaleString('en-IN')} rupaye hai.`;

        report.results.push({
          step,
          success: true,
          action_type: 'read',
          executed_immediately: true,
          result_data: { total_receivable: total },
          spoken_reply: spoken,
        });
        report.overall_reply = spoken;
      }
      continue;
    }

    // ── 3. NAVIGATION & UI ACTIONS ──
    if (
      tool === 'nav_screen' ||
      tool === 'nav_open' ||
      tool === 'nav_row' ||
      tool === 'order_open' ||
      tool === 'nav_back' ||
      tool === 'nav_home' ||
      tool === 'settings_change_brain_mode' ||
      tool === 'settings_change_language' ||
      tool === 'ui_search'
    ) {
      report.results.push({
        step,
        success: true,
        action_type: tool.startsWith('nav') ? 'nav' : 'ui',
        executed_immediately: true,
        result_data: args,
      });
      continue;
    }

    // Unknown tool fallback
    report.results.push({
      step,
      success: false,
      action_type: 'ui',
      executed_immediately: false,
      error: `Unsupported tool "${tool}" in executor`,
    });
  }

  // Slip tools compose the spoken answer from DB JSON only
  if (slipSpoken.length && report.proposals_created === 0) {
    report.overall_reply = slipSpoken.join(' ').replace(/\s+/g, ' ').trim();
  }

  return report;
}
