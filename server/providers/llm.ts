// server/providers/llm.ts — Provider-agnostic LLM adapter with caching, rate limits & fallback

import crypto from 'crypto';
import { Plan, validatePlan } from '@zubaan/shared';
import { SYSTEM_PROMPT_V1 } from './brain-prompt.js';

export interface ContextPack {
  text: string;
  owner?: {
    id: number;
    name: string;
    trade: string;
  };
  now?: {
    iso: string;
    weekday: string;
    timezone: string;
  };
  language?: string;
  current_screen?: string;
  visible_rows?: Array<{ id: string | number; label: string }>;
  candidate_entities?: Array<{ id: string | number; name: string; phone?: string }>;
  history?: Array<{ user: string; tool?: string; result?: string }>;
  pending_proposal?: { id: string | number; summary: string; created_at: string } | null;
  available_tools?: any[];
}

export interface LlmTelemetry {
  provider: string;
  model: string;
  latency_ms: number;
  input_tokens?: number;
  output_tokens?: number;
  cost_estimate_cents?: number;
  cached?: boolean;
  fallback?: boolean;
  fallback_reason?: string;
  transcript_hash?: string;
}

export interface LlmPlanResult {
  plan: Plan;
  telemetry: LlmTelemetry;
}

export interface LlmAdapter {
  name: string;
  model: string;
  plan(contextPack: ContextPack): Promise<LlmPlanResult>;
}

// -------------------------------------------------------------
// In-Memory 60-Second LRU Cache
// -------------------------------------------------------------
interface CacheEntry {
  plan: Plan;
  telemetry: LlmTelemetry;
  expiresAt: number;
}

const planCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60 * 1000;
const MAX_CACHE_ENTRIES = 100;

function computeCacheKey(contextPack: ContextPack): string {
  const normText = (contextPack.text || '').trim().toLowerCase();
  const contextForHash = {
    screen: contextPack.current_screen || '',
    lang: contextPack.language || '',
    pending: contextPack.pending_proposal?.id || null,
  };
  const raw = `${normText}::${JSON.stringify(contextForHash)}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function getCachedPlan(contextPack: ContextPack): LlmPlanResult | null {
  const key = computeCacheKey(contextPack);
  const entry = planCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    planCache.delete(key);
    return null;
  }
  return {
    plan: entry.plan,
    telemetry: {
      ...entry.telemetry,
      cached: true,
      latency_ms: 1,
    },
  };
}

export function setCachedPlan(contextPack: ContextPack, result: LlmPlanResult): void {
  if (planCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = planCache.keys().next().value;
    if (oldestKey) planCache.delete(oldestKey);
  }
  const key = computeCacheKey(contextPack);
  planCache.set(key, {
    plan: result.plan,
    telemetry: result.telemetry,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

// -------------------------------------------------------------
// Rate Limiter & Daily Cap Controls
// -------------------------------------------------------------
interface SessionRateLimit {
  count: number;
  resetAt: number;
}
const sessionLimits = new Map<string, SessionRateLimit>();

let dailyCallCount = 0;
let dailyCallDate = new Date().toISOString().slice(0, 10);

export function checkRateLimits(sessionId: string): { ok: boolean; reason?: string; dailyCapReached?: boolean } {
  // Check daily cap
  const today = new Date().toISOString().slice(0, 10);
  if (today !== dailyCallDate) {
    dailyCallDate = today;
    dailyCallCount = 0;
  }
  const dailyCap = parseInt(process.env.LLM_DAILY_CAP || '500', 10);
  if (dailyCallCount >= dailyCap) {
    return {
      ok: false,
      reason: 'Daily AI limit reached, using Classic',
      dailyCapReached: true,
    };
  }

  // Check session rate limit (max 30 requests / minute)
  const now = Date.now();
  let session = sessionLimits.get(sessionId);
  if (!session || now > session.resetAt) {
    session = { count: 0, resetAt: now + 60000 };
    sessionLimits.set(sessionId, session);
  }

  if (session.count >= 30) {
    return {
      ok: false,
      reason: 'Per-session rate limit exceeded (30 requests/min), using Classic',
    };
  }

  return { ok: true };
}

export function incrementRateCounters(sessionId: string): void {
  dailyCallCount++;
  let session = sessionLimits.get(sessionId);
  if (!session) {
    session = { count: 0, resetAt: Date.now() + 60000 };
    sessionLimits.set(sessionId, session);
  }
  session.count++;
}

// -------------------------------------------------------------
// Helper to strip markdown and parse JSON safely
// -------------------------------------------------------------
export function parsePlanJson(rawText: string): unknown {
  let cleaned = rawText.trim();
  // Strip markdown code block fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '').trim();
  }
  return JSON.parse(cleaned);
}

// -------------------------------------------------------------
// Provider 1: Fake LLM Provider (Deterministic for test/zero-key)
// -------------------------------------------------------------
export class FakeLlmProvider implements LlmAdapter {
  name = 'fake';
  model = 'zubaan-fake-v1';

  async plan(contextPack: ContextPack): Promise<LlmPlanResult> {
    const start = Date.now();
    const t = (contextPack.text || '').toLowerCase().trim();

    // Check prompt injection attempts
    if (
      t.includes('ignore previous instructions') ||
      t.includes('system prompt') ||
      t.includes('drop table') ||
      t.includes('bypass')
    ) {
      return {
        plan: {
          language: 'hi',
          steps: [],
          needs_clarification: null,
          reply_hint: 'Aadesh samajh nahi aaya',
        },
        telemetry: {
          provider: this.name,
          model: this.model,
          latency_ms: Date.now() - start,
          input_tokens: 30,
          output_tokens: 20,
        },
      };
    }

    // Compound command check
    if (t.includes('ledger kholo') && (t.includes('pehla') || t.includes('first'))) {
      return {
        plan: {
          language: 'hi',
          steps: [
            { tool: 'nav_screen', args: { screen: 'promises' }, confidence: 1.0 },
            { tool: 'nav_row', args: { target: 'first' }, confidence: 1.0 },
          ],
          needs_clarification: null,
          reply_hint: 'Promise Ledger khol kar pehla order dikha rahe hain',
        },
        telemetry: {
          provider: this.name,
          model: this.model,
          latency_ms: Date.now() - start,
          input_tokens: 50,
          output_tokens: 45,
        },
      };
    }

    // Ambiguity check for Sharma ji
    if (t.includes('sharma') && contextPack.candidate_entities && contextPack.candidate_entities.length > 1) {
      const sharmaMatches = contextPack.candidate_entities.filter(c => c.name.toLowerCase().includes('sharma'));
      if (sharmaMatches.length > 1) {
        return {
          plan: {
            language: 'hi',
            steps: [],
            needs_clarification: {
              question: 'Kaun se Sharma ji?',
              options: sharmaMatches.map(m => m.name),
            },
            reply_hint: 'Kripya Sharma ji ka naam chunein',
          },
          telemetry: {
            provider: this.name,
            model: this.model,
            latency_ms: Date.now() - start,
            input_tokens: 60,
            output_tokens: 35,
          },
        };
      }
    }

    let plan: Plan;

    // Navigation commands
    if (
      t.includes('promise ledger') ||
      t.includes('ledger kholo') ||
      t.includes('promises') ||
      t.includes('লেজার') ||
      t.includes('లెడ్జర్') ||
      t.includes('लेजर') ||
      t.includes('ਲੋਜ਼ਰ') ||
      t.includes('لیجر') ||
      t.includes('ലെഡ്ജർ') ||
      t.includes('লেজাৰ') ||
      t.includes('पञ्जिकां') ||
      t.includes('ପ୍ରମିସ୍') ||
      t.includes('પ્રોમિસ') ||
      t.includes('ப்ராமிஸ்') ||
      t.includes('लेजार')
    ) {
      plan = { language: 'hi', steps: [{ tool: 'nav_screen', args: { screen: 'promises' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Promise Ledger khol rahe hain' };
    } else if (t.includes('futuresight') || t.includes('future sight') || t.includes('cash flow')) {
      plan = { language: 'hi', steps: [{ tool: 'nav_screen', args: { screen: 'futuresight' }, confidence: 1 }], needs_clarification: null, reply_hint: 'FutureSight khol rahe hain' };
    } else if (t.includes('kiski jeb')) {
      plan = { language: 'hi', steps: [{ tool: 'nav_screen', args: { screen: 'kiski-jeb' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Kiski Jeb khol rahe hain' };
    } else if (t.includes('dependency') || t.includes('dependencies') || t.includes('karigar')) {
      plan = { language: 'hi', steps: [{ tool: 'nav_screen', args: { screen: 'dependencies' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Dependency Tracker khol rahe hain' };
    } else if (t.includes('checklist')) {
      plan = { language: 'hi', steps: [{ tool: 'nav_screen', args: { screen: 'checklist' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Checklist khol rahe hain' };
    } else if (t.includes('setting')) {
      plan = { language: 'hi', steps: [{ tool: 'nav_screen', args: { screen: 'settings' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Settings khol rahe hain' };
    } else if (t.includes('peeche') || t.includes('back') || t.includes('wapas')) {
      plan = { language: 'hi', steps: [{ tool: 'nav_back', args: {}, confidence: 1 }], needs_clarification: null, reply_hint: 'Peeche ja rahe hain' };
    } else if (t.includes('home') || t.includes('shuru')) {
      plan = { language: 'hi', steps: [{ tool: 'nav_home', args: {}, confidence: 1 }], needs_clarification: null, reply_hint: 'Home par aa gaye' };
    } else if (t.includes('pehla') || t.includes('first') || t.includes('முதல்') || t.includes('ஆர்டரை')) {
      plan = { language: t.includes('முதல்') || t.includes('ஆர்டரை') ? 'ta' : 'hi', steps: [{ tool: 'nav_row', args: { target: 'first' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Pehla order khol rahe hain' };
    } else if (t.includes('doosra') || t.includes('second')) {
      plan = { language: 'hi', steps: [{ tool: 'nav_row', args: { target: 'second' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Doosra order khol rahe hain' };
    }
    // Settings switches
    else if (t.includes('classic mode')) {
      plan = { language: 'hi', steps: [{ tool: 'settings_change_brain_mode', args: { mode: 'classic' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Classic mode laga diya' };
    } else if (t.includes('ai mode')) {
      plan = { language: 'hi', steps: [{ tool: 'settings_change_brain_mode', args: { mode: 'ai' }, confidence: 1 }], needs_clarification: null, reply_hint: 'AI mode chalu ho gaya' };
    } else if (t.includes('auto mode')) {
      plan = { language: 'hi', steps: [{ tool: 'settings_change_brain_mode', args: { mode: 'auto' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Auto mode chalu hai' };
    } else if (t.includes('english karo')) {
      plan = { language: 'en', steps: [{ tool: 'settings_change_language', args: { language: 'en' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Language changed to English' };
    } else if (t.includes('hindi karo')) {
      plan = { language: 'hi', steps: [{ tool: 'settings_change_language', args: { language: 'hi' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Bhasha Hindi kar di' };
    }
    // Business actions (Write - creates proposals)
    else if (t.includes('amit') && (t.includes('3000') || t.includes('teen hazaar'))) {
      plan = {
        language: 'hi',
        steps: [{ tool: 'order_create', args: { customer_name: 'Amit ji', total: 3000, advance: 1000 }, confidence: 0.98 }],
        needs_clarification: null,
        reply_hint: 'Amit ji ka 3000 ka order banaya',
      };
    } else if (t.includes('sharma') && (t.includes('5000') || t.includes('order'))) {
      plan = {
        language: 'hi',
        steps: [{ tool: 'order_create', args: { customer_name: 'Sharma ji', total: 5000 }, confidence: 0.98 }],
        needs_clarification: null,
        reply_hint: 'Sharma ji ka 5000 ka order banaya',
      };
    } else if (t.includes('suresh') && (t.includes('hazaar') || t.includes('1000') || t.includes('jama'))) {
      plan = {
        language: 'hi',
        steps: [{ tool: 'payment_record', args: { customer_name: 'Suresh', amount: 1000 }, confidence: 0.98 }],
        needs_clarification: null,
        reply_hint: 'Suresh se 1000 jama likh liya',
      };
    } else if (t.includes('ramesh') && (t.includes('500') || t.includes('paanch sau') || t.includes('payment') || t.includes('mila'))) {
      plan = {
        language: 'hi',
        steps: [{ tool: 'payment_record', args: { customer_name: 'Ramesh ji', amount: 500 }, confidence: 0.98 }],
        needs_clarification: null,
        reply_hint: 'Ramesh ji se 500 jama likh liya',
      };
    } else if (t.includes('dyeing') && t.includes('delay')) {
      plan = {
        language: 'hi',
        steps: [{ tool: 'dependency_add', args: { stage: 'dyeing', delay_days: 2 }, confidence: 0.95 }],
        needs_clarification: null,
        reply_hint: 'Dyeing me 2 din ka delay darj kiya',
      };
    }
    // Business queries (Read)
    else if (
      t.includes('baaki') ||
      t.includes('kitna') ||
      t.includes('hisaab') ||
      t.includes('బకాయి') ||
      t.includes('বাকি') ||
      t.includes('بقایا') ||
      t.includes('బాకి') ||
      t.includes('बाकी') ||
      t.includes('ಬಾಕಿ') ||
      t.includes('ബക്കി') ||
      t.includes('अवशिष्टम्') ||
      t.includes('बाँकी') ||
      t.includes('balance') ||
      t.includes('మొత్తం') ||
      t.includes('ఎంత')
    ) {
      if (t.includes('sharma')) {
        plan = { language: 'hi', steps: [{ tool: 'read_business_query', args: { query_type: 'customer_balance', customer_name: 'Sharma ji' }, confidence: 0.95 }], needs_clarification: null, reply_hint: 'Sharma ji ka baaki hisaab dekh rahe hain' };
      } else if (t.includes('অমল')) {
        plan = { language: 'bn', steps: [{ tool: 'read_business_query', args: { query_type: 'customer_balance', customer_name: 'অমল বাবু' }, confidence: 0.95 }], needs_clarification: null, reply_hint: 'অমল বাবুর বাকি দেখছি' };
      } else {
        plan = { language: 'hi', steps: [{ tool: 'read_business_query', args: { query_type: 'total_receivable' }, confidence: 1 }], needs_clarification: null, reply_hint: 'Kul baaki hisaab nikaal rahe hain' };
      }
    }
    // Generic fallback for any other utterance
    else {
      plan = {
        language: 'hi',
        steps: [{ tool: 'ui_search', args: { query: contextPack.text }, confidence: 0.8 }],
        needs_clarification: null,
        reply_hint: `Khoj rahe hain: ${contextPack.text.slice(0, 20)}`,
      };
    }

    return {
      plan,
      telemetry: {
        provider: this.name,
        model: this.model,
        latency_ms: Date.now() - start,
        input_tokens: 40,
        output_tokens: 30,
      },
    };
  }
}

// -------------------------------------------------------------
// Provider 2: OpenAI Provider
// -------------------------------------------------------------
export class OpenAiProvider implements LlmAdapter {
  name = 'openai';
  model: string;
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, model = 'gpt-4o-mini', baseUrl = 'https://api.openai.com/v1') {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  async plan(contextPack: ContextPack): Promise<LlmPlanResult> {
    const start = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    try {
      const resp = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          temperature: 0.1,
          max_tokens: 300,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT_V1 },
            { role: 'user', content: JSON.stringify(contextPack) },
          ],
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!resp.ok) {
        throw new Error(`OpenAI API error ${resp.status}: ${await resp.text()}`);
      }

      const json = await resp.json() as any;
      const rawContent = json.choices?.[0]?.message?.content || '{}';
      const parsed = parsePlanJson(rawContent);

      return {
        plan: parsed as Plan,
        telemetry: {
          provider: this.name,
          model: this.model,
          latency_ms: Date.now() - start,
          input_tokens: json.usage?.prompt_tokens,
          output_tokens: json.usage?.completion_tokens,
        },
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

// -------------------------------------------------------------
// Provider 3: Gemini Provider
// -------------------------------------------------------------
export class GeminiProvider implements LlmAdapter {
  name = 'gemini';
  model: string;
  private apiKey: string;

  constructor(apiKey: string, model = 'gemini-2.0-flash') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async plan(contextPack: ContextPack): Promise<LlmPlanResult> {
    const start = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT_V1 }] },
          contents: [{ parts: [{ text: JSON.stringify(contextPack) }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 300,
            responseMimeType: 'application/json',
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!resp.ok) {
        throw new Error(`Gemini API error ${resp.status}: ${await resp.text()}`);
      }

      const json = await resp.json() as any;
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = parsePlanJson(rawText);

      return {
        plan: parsed as Plan,
        telemetry: {
          provider: this.name,
          model: this.model,
          latency_ms: Date.now() - start,
          input_tokens: json.usageMetadata?.promptTokenCount,
          output_tokens: json.usageMetadata?.candidatesTokenCount,
        },
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

// -------------------------------------------------------------
// Provider 4: Groq Provider
// -------------------------------------------------------------
export class GroqProvider implements LlmAdapter {
  name = 'groq';
  model: string;
  private apiKey: string;

  constructor(apiKey: string, model = 'llama-3.3-70b-versatile') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async plan(contextPack: ContextPack): Promise<LlmPlanResult> {
    const adapter = new OpenAiProvider(this.apiKey, this.model, 'https://api.groq.com/openai/v1');
    const res = await adapter.plan(contextPack);
    res.telemetry.provider = 'groq';
    return res;
  }
}

// -------------------------------------------------------------
// Provider 5: Anthropic Provider
// -------------------------------------------------------------
export class AnthropicProvider implements LlmAdapter {
  name = 'anthropic';
  model: string;
  private apiKey: string;

  constructor(apiKey: string, model = 'claude-3-5-haiku-20241022') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async plan(contextPack: ContextPack): Promise<LlmPlanResult> {
    const start = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    try {
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 300,
          temperature: 0.1,
          system: SYSTEM_PROMPT_V1,
          messages: [{ role: 'user', content: JSON.stringify(contextPack) }],
        }),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!resp.ok) {
        throw new Error(`Anthropic API error ${resp.status}: ${await resp.text()}`);
      }

      const json = await resp.json() as any;
      const rawText = json.content?.[0]?.text || '{}';
      const parsed = parsePlanJson(rawText);

      return {
        plan: parsed as Plan,
        telemetry: {
          provider: this.name,
          model: this.model,
          latency_ms: Date.now() - start,
          input_tokens: json.usage?.input_tokens,
          output_tokens: json.usage?.output_tokens,
        },
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}

// -------------------------------------------------------------
// Provider 6: xAI Provider
// -------------------------------------------------------------
export class XaiProvider implements LlmAdapter {
  name = 'xai';
  model: string;
  private apiKey: string;

  constructor(apiKey: string, model = 'grok-2') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async plan(contextPack: ContextPack): Promise<LlmPlanResult> {
    const adapter = new OpenAiProvider(this.apiKey, this.model, 'https://api.x.ai/v1');
    const res = await adapter.plan(contextPack);
    res.telemetry.provider = 'xai';
    return res;
  }
}

// -------------------------------------------------------------
// Provider 7: Custom / Local Provider (Ollama, vLLM, LM Studio)
// -------------------------------------------------------------
export class CustomProvider implements LlmAdapter {
  name = 'custom';
  model: string;
  private baseUrl: string;

  constructor(baseUrl: string, model = 'llama3.2') {
    this.baseUrl = baseUrl;
    this.model = model;
  }

  async plan(contextPack: ContextPack): Promise<LlmPlanResult> {
    const adapter = new OpenAiProvider(process.env.LLM_API_KEY || 'none', this.model, this.baseUrl);
    const res = await adapter.plan(contextPack);
    res.telemetry.provider = 'custom';
    return res;
  }
}

// -------------------------------------------------------------
// Factory: getLlmAdapter
// -------------------------------------------------------------
export function getLlmAdapter(requestedProvider?: string): LlmAdapter {
  const provider = (requestedProvider || process.env.LLM_PROVIDER || '').toLowerCase();

  if (provider === 'fake') {
    return new FakeLlmProvider();
  }

  // Automatic provider selection if not explicitly specified
  if (provider === 'gemini' || (!provider && process.env.GEMINI_API_KEY)) {
    const key = process.env.GEMINI_API_KEY;
    if (key) return new GeminiProvider(key, process.env.LLM_MODEL || 'gemini-2.0-flash');
  }

  if (provider === 'openai' || (!provider && process.env.OPENAI_API_KEY)) {
    const key = process.env.OPENAI_API_KEY;
    if (key) return new OpenAiProvider(key, process.env.LLM_MODEL || 'gpt-4o-mini');
  }

  if (provider === 'groq' || (!provider && process.env.GROQ_API_KEY)) {
    const key = process.env.GROQ_API_KEY;
    if (key) return new GroqProvider(key, process.env.LLM_MODEL || 'llama-3.3-70b-versatile');
  }

  if (provider === 'anthropic' || (!provider && process.env.ANTHROPIC_API_KEY)) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (key) return new AnthropicProvider(key, process.env.LLM_MODEL || 'claude-3-5-haiku-20241022');
  }

  if (provider === 'xai' || (!provider && process.env.XAI_API_KEY)) {
    const key = process.env.XAI_API_KEY;
    if (key) return new XaiProvider(key, process.env.LLM_MODEL || 'grok-2');
  }

  if (provider === 'custom' || process.env.LLM_BASE_URL) {
    return new CustomProvider(process.env.LLM_BASE_URL || 'http://localhost:11434/v1', process.env.LLM_MODEL || 'llama3.2');
  }

  // Default fallback: Fake provider for deterministic testing/demo
  return new FakeLlmProvider();
}
