// Code Swap AI proxy (Cloudflare Worker)
// Keeps the Gemini API key secret, only accepts requests from the Code Swap site,
// and rate-limits each visitor so nobody can burn through the free quota.

const MAX_PROMPT_CHARS = 30000; // about 700 lines of code plus instructions
const FULL = 'Please try again in 1 minute. The server is full.'; // shown whenever a limit is hit or Google is busy

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': okOrigin ? origin : allowed[0] || '',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const json = (status, body, extra = {}) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json', ...extra } });

    if (request.method === 'OPTIONS') return new Response(null, { status: okOrigin ? 204 : 403, headers: cors });
    if (request.method !== 'POST') return json(405, { error: 'Use POST.' });
    if (!okOrigin) return json(403, { error: 'This AI service only works from the Code Swap website.' });

    // ---- Feedback from the site's Feedback button (saved privately in Cloudflare KV) ----
    if (new URL(request.url).pathname === '/feedback') {
      if (!env.FEEDBACK) return json(500, { error: 'Feedback is not set up yet.' });
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const ok = await env.PER_USER_LIMIT.limit({ key: 'feedback:' + ip });
      if (!ok.success) return json(429, { error: 'Thanks! You just sent feedback. Please wait a minute before sending more.' });
      let body;
      try { body = await request.json(); } catch { return json(400, { error: 'Bad request.' }); }
      const text = String(body.message || '').trim().slice(0, 2000);
      if (!text) return json(400, { error: 'Please write some feedback first.' });
      const rating = ['😍', '🙂', '😐', '🙁'].includes(body.rating) ? body.rating : '';
      const contact = String(body.contact || '').trim().slice(0, 200);
      const when = new Date().toISOString();
      const key = when + '-' + crypto.randomUUID().slice(0, 8);
      // No IP address is stored, only what the visitor typed, the time and their country.
      await env.FEEDBACK.put(key, JSON.stringify({ when, rating, message: text, contact, country: request.cf?.country || '' }),
        { metadata: { rating, preview: text.slice(0, 80) } });
      return json(200, { ok: true });
    }

    if (!env.GEMINI_API_KEY) return json(500, { error: 'The server is missing its Gemini API key.' });

    // ---- Rate limiting ----
    // Per visitor (by IP address), plus an overall cap for the whole site.
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const perUser = await env.PER_USER_LIMIT.limit({ key: ip });
    if (!perUser.success) {
      return json(429, { error: FULL, retryAfter: 60 }, { 'Retry-After': '60' });
    }
    const site = await env.SITE_LIMIT.limit({ key: 'all-visitors' });
    if (!site.success) {
      return json(429, { error: FULL, retryAfter: 60 }, { 'Retry-After': '60' });
    }

    // ---- Check the request ----
    let prompt;
    try { ({ prompt } = await request.json()); } catch { return json(400, { error: 'Bad request.' }); }
    if (typeof prompt !== 'string' || !prompt.trim()) return json(400, { error: 'Nothing to send to the AI.' });
    if (prompt.length > MAX_PROMPT_CHARS) return json(413, { error: 'That code is too long. Try a smaller piece.' });

    // ---- Call Gemini and stream the answer straight back ----
    const model = env.GEMINI_MODEL || 'gemini-flash-latest';
    const backup = env.BACKUP_MODEL || 'gemini-flash-lite-latest';
    const callGemini = (m, generationConfig) => fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:streamGenerateContent?alt=sse`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig }),
      }
    );
    const base = { maxOutputTokens: 24000 };
    // Less "thinking" = the code starts appearing much sooner. Code conversion doesn't need deep reasoning.
    // If a model doesn't support that setting, ask again with its defaults.
    const tryModel = async m => {
      const r = await callGemini(m, { ...base, thinkingConfig: { thinkingLevel: env.THINKING_LEVEL || 'low' } });
      return r.status === 400 ? callGemini(m, base) : r;
    };
    // Google sometimes says a model is busy ("high demand"). Wait a moment and retry,
    // then switch to the lighter backup model, which is usually less busy.
    const busy = r => r.status === 503 || r.status === 500 || r.status === 429;
    let upstream = await tryModel(model);
    if (busy(upstream)) { await new Promise(res => setTimeout(res, 1500)); upstream = await tryModel(model); }
    if (busy(upstream) && backup && backup !== model) upstream = await tryModel(backup);

    if (!upstream.ok) {
      let msg = `The AI service returned an error (${upstream.status}).`;
      try { msg = (await upstream.json()).error.message || msg; } catch {}
      if (upstream.status === 503 || upstream.status === 500) {
        return json(503, { error: FULL, retryAfter: 60 }, { 'Retry-After': '60' });
      }
      if (upstream.status === 429) {
        return json(429, { error: FULL, retryAfter: 60 }, { 'Retry-After': '60' });
      }
      // Don't pass key-related details on to visitors.
      if (upstream.status === 400 || upstream.status === 403) msg = 'The AI service is not set up correctly. Tell the site owner.';
      return json(502, { error: msg });
    }

    return new Response(upstream.body, {
      status: 200,
      headers: { ...cors, 'content-type': 'text/event-stream', 'cache-control': 'no-store' },
    });
  },
};
