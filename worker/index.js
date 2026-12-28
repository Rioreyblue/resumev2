// Cloudflare Worker: verifies Turnstile token and sends contact email via Resend.
// Deploy steps are listed in worker/wrangler.toml comments.

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowedOrigins = (env.ALLOWED_ORIGIN || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const corsOrigin =
      allowedOrigins.length === 0 || allowedOrigins.includes(origin)
        ? origin || '*'
        : allowedOrigins[0];

    const corsHeaders = {
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Content-Type': 'application/json'
    };

    // Handle browser CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405, corsHeaders);
    }

    // Parse & validate payload from script.js
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Invalid JSON body' }, 400, corsHeaders);
    }

    const name = String(body.name || '').trim().slice(0, 120);
    const email = String(body.email || '').trim().slice(0, 200);
    const service = String(body.service || '').trim().slice(0, 80);
    const message = String(body.message || '').trim().slice(0, 4000);
    const turnstileToken = String(body.turnstileToken || '').trim();

    if (!name || !email || !message || !turnstileToken) {
      return json({ error: 'Missing required fields' }, 400, corsHeaders);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Invalid email address' }, 400, corsHeaders);
    }

    // Reject disallowed origins when ALLOWED_ORIGIN is configured
    if (allowedOrigins.length > 0 && origin && !allowedOrigins.includes(origin)) {
      return json({ error: 'Origin not allowed' }, 403, corsHeaders);
    }

    // 1. Verify Cloudflare Turnstile token using your private TURNSTILE_SECRET_KEY
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: turnstileToken,
        remoteip: request.headers.get('CF-Connecting-IP') || ''
      })
    });

    const verifyData = await verifyRes.json();
    if (!verifyData.success) {
      return json({ error: 'Turnstile verification failed' }, 403, corsHeaders);
    }

    // 2. Send email via Resend REST API using your private RESEND_API_KEY
    const textLines = [
      `New portfolio message from ${name}`,
      `Email: ${email}`,
      service ? `Looking for: ${service}` : null,
      '',
      message
    ].filter(line => line !== null);

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [env.TO_EMAIL],
        reply_to: email,
        subject: `Portfolio Inquiry: ${name}${service ? ` (${service})` : ''}`,
        text: textLines.join('\n')
      })
    });

    if (!emailRes.ok) {
      return json({ error: 'Failed to send email' }, 502, corsHeaders);
    }

    return json({ ok: true }, 200, corsHeaders);
  }
};

function json(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers });
}
