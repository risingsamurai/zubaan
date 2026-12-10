// server/routes/command.ts — Zubaan Command helpers. Neither route confirms anything by itself.
//   POST /api/command/confirm   — label the owner's reply to a PENDING write (restricted classifier + code gates).
//                                 No pending proposal → 409 and the classifier is never called. The client then
//                                 sends the plain "haan"/"nahi"/correction through the EXISTING confirmation flow.
//   POST /api/command/run-steps — run the plan steps that waited behind a write, through the SAME executor
//                                 (reads run, any further write becomes a proposal needing "haan").
import express from 'express';
import { validatePlan, decideConfirm, isExactConfirmPhrase, classifyReplyOffline } from '@zubaan/shared';
import { getPendingProposal } from '../assistant.js';
import { executePlan } from '../brain/executor.js';
import { classifyConfirmReply } from '../providers/geminiConfirm.js';

export const commandRouter = express.Router();
export const commandStats = { classifierCalls: 0 };

commandRouter.post('/command/confirm', async (req, res) => {
  const ownerId = Number(req.body?.owner_id || 1);
  const reply = String(req.body?.reply || '').slice(0, 300);
  const pending = getPendingProposal(ownerId) as (ReturnType<typeof getPendingProposal> & { created_at?: string }) | null;
  if (!pending) {
    return res.status(409).json({ error: 'COMMAND_NO_PENDING', message: 'Nothing is waiting for a yes.', next_step: 'Give a command first.' });
  }
  const started = Date.now();
  let out: { label: any; source: string; latency_ms: number; error?: string };
  if (isExactConfirmPhrase(reply)) out = { label: classifyReplyOffline(reply), source: 'exact', latency_ms: 0 };
  else { commandStats.classifierCalls++; out = await classifyConfirmReply(pending.readback_text, reply); }
  const readbackAt = Date.parse(String(pending.created_at || '')) || started;
  const decision = decideConfirm(out.label, readbackAt, Date.now());
  res.json({ proposal_id: pending.id, label: out.label, source: out.source, latency_ms: out.latency_ms, error: out.error, decision });
});

commandRouter.get('/command/stats', (_req, res) => res.json(commandStats));

commandRouter.post('/command/run-steps', (req, res) => {
  const ownerId = Number(req.body?.owner_id || 1);
  const steps = Array.isArray(req.body?.steps) ? req.body.steps.slice(0, 4) : [];
  const text = String(req.body?.text || '');
  const context = req.body?.context || {};
  const validation = validatePlan({ language: context.language || 'hi', steps }, undefined, { strictArgs: false });
  if (!validation.valid) return res.status(400).json({ error: 'COMMAND_BAD_STEPS', message: validation.error, next_step: 'Say the command again.' });
  const execution = executePlan(validation.plan!, text, ownerId, { language: context.language, selectedCommitmentId: context.selected_commitment_id ?? null });
  res.json({ mode: 'ai', plan: validation.plan, execution });
});
