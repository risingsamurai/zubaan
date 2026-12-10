// server/providers/liveToken.ts — ephemeral tokens for the browser's Gemini Live voice.
// The GEMINI_API_KEY never leaves the server: the browser gets a single-use token (1 minute to open
// the session, 30 minutes to use it) whose setup is locked here (model, voice, language, the one
// owner_turn tool, the "only say what Zubaan hands you" instruction). Docs (checked Dec 2026):
// https://ai.google.dev/gemini-api/docs/live-api/ephemeral-tokens — POST v1beta/auth_tokens with
// x-goog-api-key; the token is the response "name"; the browser passes it as access_token to
// BidiGenerateContentConstrained.
import { buildBrowserLiveSetup, liveLanguageCode, LIVE_BROWSER_MODEL_DEFAULT, LIVE_BROWSER_VOICE_DEFAULT, LIVE_CONSTRAINED_WS } from '@zubaan/shared';

export const LIVE_TOKEN_URL_DEFAULT = 'https://generativelanguage.googleapis.com/v1beta/auth_tokens';
const TIMEOUT_MS = 6000;

export type LiveTokenResult =
  | { ok: true; token: string; model: string; voice: string; lang: string; wsUrl: string; setup: ReturnType<typeof buildBrowserLiveSetup>; expiresAt: string }
  | { ok: false; status: number; code: string; message: string; next_step: string };

export function browserLiveModel(env: NodeJS.ProcessEnv = process.env): string {
  return env.GEMINI_BROWSER_LIVE_MODEL || LIVE_BROWSER_MODEL_DEFAULT;
}
export function browserLiveVoice(env: NodeJS.ProcessEnv = process.env): string {
  return env.GEMINI_BROWSER_LIVE_VOICE || LIVE_BROWSER_VOICE_DEFAULT;
}

export async function mintLiveToken(
  langIn: unknown,
  opts: { env?: NodeJS.ProcessEnv; fetchImpl?: typeof fetch; now?: Date } = {},
): Promise<LiveTokenResult> {
  const env = opts.env || process.env;
  const doFetch = opts.fetchImpl || fetch;
  const lang = liveLanguageCode(typeof langIn === 'string' ? langIn : '');
  if (!lang) {
    return { ok: false, status: 400, code: 'LIVE_LANG_UNSUPPORTED', message: 'The Gemini voice is set up for Hindi and English only.', next_step: 'The browser voice is used for this language.' };
  }
  const key = env.GEMINI_API_KEY;
  if (!key) {
    return { ok: false, status: 503, code: 'LIVE_NO_KEY', message: 'No GEMINI_API_KEY on the server.', next_step: 'The browser voice is used. Add GEMINI_API_KEY to the server .env for the Gemini voice.' };
  }
  const model = browserLiveModel(env);
  const voice = browserLiveVoice(env);
  const setup = buildBrowserLiveSetup({ lang, model, voice });
  const now = opts.now || new Date();
  const expiresAt = new Date(now.getTime() + 30 * 60_000).toISOString();
  const body = {
    uses: 1,
    expireTime: expiresAt,
    newSessionExpireTime: new Date(now.getTime() + 60_000).toISOString(),
    bidiGenerateContentSetup: setup,
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await doFetch(env.GEMINI_LIVE_TOKEN_URL || LIVE_TOKEN_URL_DEFAULT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!r.ok) {
      return { ok: false, status: 502, code: r.status === 429 ? 'LIVE_RATE_LIMIT' : 'LIVE_TOKEN_FAILED', message: `Gemini did not issue a voice token (HTTP ${r.status}).`, next_step: 'The browser voice is used for now. Check the key and quota.' };
    }
    const j = (await r.json()) as any;
    const token = typeof j?.name === 'string' ? j.name : '';
    if (!token) {
      return { ok: false, status: 502, code: 'LIVE_TOKEN_EMPTY', message: 'Gemini answered without a token.', next_step: 'The browser voice is used for now.' };
    }
    return { ok: true, token, model, voice, lang, wsUrl: env.GEMINI_BROWSER_LIVE_WS || LIVE_CONSTRAINED_WS, setup, expiresAt };
  } catch (e: any) {
    return { ok: false, status: 502, code: e?.name === 'AbortError' ? 'LIVE_TOKEN_TIMEOUT' : 'LIVE_TOKEN_NETWORK', message: 'Could not reach Gemini for a voice token.', next_step: 'The browser voice is used for now. Check the internet connection.' };
  } finally {
    clearTimeout(timer);
  }
}
