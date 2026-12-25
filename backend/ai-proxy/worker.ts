/**
 * JaanAura AI Proxy (Cloudflare Worker)
 *
 * Keeps your OpenAI API key on the server and verifies that callers are
 * signed-in JaanAura users (via Supabase Auth JWT) before spending tokens.
 *
 * Deploy:
 *   cd backend/ai-proxy
 *   npx wrangler secret put OPENAI_API_KEY
 *   npx wrangler secret put SUPABASE_URL               # https://ltqzvrgakesoyjdlhuyf.supabase.co
 *   npx wrangler secret put SUPABASE_PUBLISHABLE_KEY   # sb_publishable_...
 *   npx wrangler deploy
 */

export interface Env {
  OPENAI_API_KEY: string;
  SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
}

const ALLOWED_MODELS = new Set(['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o']);
const MAX_REQUESTS_PER_MIN = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > MAX_REQUESTS_PER_MIN;
}

async function verifySupabaseUser(authHeader: string, env: Env): Promise<string | null> {
  if (!authHeader.startsWith('Bearer ')) return null;
  const res = await fetch(`${env.SUPABASE_URL!.replace(/\/+$/, '')}/auth/v1/user`, {
    headers: {
      Authorization: authHeader,
      apikey: env.SUPABASE_PUBLISHABLE_KEY!,
    },
  });
  if (!res.ok) return null;
  const user = (await res.json()) as { id?: string };
  return user.id ?? null;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    if (request.method !== 'POST' || !url.pathname.endsWith('/chat/completions')) {
      return json({ error: 'Not found' }, 404);
    }

    let rateKey = request.headers.get('CF-Connecting-IP') ?? 'unknown';

    if (env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY) {
      const auth = request.headers.get('Authorization') ?? '';
      const userId = await verifySupabaseUser(auth, env);
      if (!userId) {
        return json({ error: 'Please sign in to your JaanAura account to use Aura AI.' }, 401);
      }
      rateKey = `user:${userId}`;
    }

    if (rateLimited(rateKey)) {
      return json({ error: 'Too many requests. Please wait a minute.' }, 429);
    }

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return json({ error: 'Invalid JSON' }, 400);
    }

    const model = typeof body.model === 'string' && ALLOWED_MODELS.has(body.model) ? body.model : 'gpt-4o-mini';

    const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: body.messages,
        tools: body.tools,
        tool_choice: body.tool_choice ?? 'auto',
        temperature: typeof body.temperature === 'number' ? body.temperature : 0.5,
        max_tokens: 600,
      }),
    });

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders() },
    });
  },
};

function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
}

function json(data: unknown, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}
