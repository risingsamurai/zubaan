// server/routes/voice.ts — POST /api/voice/live-token: an ephemeral Gemini Live token for the owner's browser.
// The response never contains the API key; errors carry a code, a message and a next step.
import { Router } from 'express';
import { mintLiveToken } from '../providers/liveToken.js';

export const voiceRouter = Router();

voiceRouter.post('/voice/live-token', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const result = await mintLiveToken(req.body?.lang);
  if (!result.ok) {
    const { status, ...rest } = result;
    return res.status(status).json(rest);
  }
  const { ok: _ok, ...rest } = result;
  res.json(rest);
});
