const services = new Map([
  ['web-development', 'Web development'],
  ['mobile-iot', 'Mobile & IoT'],
  ['ui/ux-design', 'UI/UX design'],
  ['consulting', 'Consulting'],
  ['other', 'Other']
]);

// Bound the request even for chunked uploads without a Content-Length header.
async function readMessage(request) {
  if (!request.body) return null;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  for await (const chunk of request.body) {
    bytes += chunk.byteLength;
    if (bytes > 32768) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (!origin || origin !== env.ALLOWED_ORIGIN) {
      return new Response(null, { status: 403 });
    }
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store',
      'Vary': 'Origin'
    };
    const fail = (status, error) => Response.json({ error }, { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return fail(405, 'Method not allowed');
    if (request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
      return fail(415, 'Expected JSON');
    }
    let body;
    try {
      body = await readMessage(request);
    } catch {
      return fail(400, 'Invalid request');
    }
    const { name, email, message, service = '', turnstileToken } = body ?? {};
    if (![name, email, message, turnstileToken].every(value => typeof value === 'string' && value.trim()) ||
        name.length > 120 || email.length > 200 || message.length > 4000 || turnstileToken.length > 2048 ||
        /[\x00-\x1f\x7f]/.test(name) || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email) ||
        (service !== '' && !services.has(service))) {
      return fail(400, 'Invalid contact details');
    }
    if (!env.TURNSTILE_SECRET_KEY || !env.RESEND_API_KEY || !env.TO_EMAIL || !env.FROM_EMAIL) {
      return fail(503, 'Delivery unavailable');
    }

    try {
      const params = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: turnstileToken });
      const ip = request.headers.get('CF-Connecting-IP');
      if (ip) params.set('remoteip', ip);
      const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST', body: params, signal: AbortSignal.timeout(8000)
      });
      if (!verification.ok) return fail(502, 'Verification unavailable');
      const result = await verification.json();
      if (result.success !== true || result.hostname !== new URL(origin).hostname || result.action !== 'contact') {
        return fail(403, 'Verification failed');
      }

      // Only the portfolio owner receives mail. Visitors supply the reply address.
      const topic = services.get(service) || 'Portfolio inquiry';
      const sent = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: 'Bearer ' + env.RESEND_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: env.FROM_EMAIL,
          to: [env.TO_EMAIL],
          reply_to: email,
          subject: topic + ' from ' + name.trim(),
          text: [name.trim(), email, topic, '', message.trim()].join('\n')
        })
      });
      if (!sent.ok || !(await sent.json()).id) {
        console.error(JSON.stringify({ event: 'delivery_failed', status: sent.status }));
        return fail(502, 'Delivery unavailable');
      }
      return Response.json({ ok: true }, { headers });
    } catch {
      return fail(502, 'Unable to confirm delivery');
    }
  }
};
