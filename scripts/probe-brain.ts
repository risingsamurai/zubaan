// Times the real text-brain request (with tool declarations) against Gemini. Key from server/.env, never printed.
import 'dotenv/config';
import { GeminiProvider, GeminiError } from './../server/providers/gemini.js';
const key = process.env.GEMINI_API_KEY || '';
const model = process.argv[2] || process.env.GEMINI_BRAIN_MODEL || process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const n = Number(process.argv[3] || 6);
(async () => {
  const g = new GeminiProvider(key, { model, timeoutMs: 20000 });
  const ms: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = Date.now();
    try { const r = await g.plan({ utterance: i % 2 ? 'Promise Ledger kholo' : 'aaj ka hisaab dikhao', screen: 'home', language: 'hi' } as any); ms.push(Date.now() - t); console.log(`${model} ok ${Date.now() - t} ms tools=${r.plan.steps.map((s: any) => s.tool).join(',')}`); }
    catch (e: any) { console.log(`${model} ${e instanceof GeminiError ? e.code : e?.name} status=${e?.status ?? '-'} ${Date.now() - t} ms`); }
  }
  ms.sort((a, b) => a - b);
  if (ms.length) console.log(`p50 ${ms[Math.ceil(ms.length * 0.5) - 1]} ms, p90 ${ms[Math.ceil(ms.length * 0.9) - 1]} ms, over 3000 ms: ${ms.filter((x) => x > 3000).length}/${ms.length}`);
})();
