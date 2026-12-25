import { supabase } from '@/lib/supabase';
import type { CoachMessage } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';
import { buildSystemPrompt } from './context';
import { getApiKey } from './keyStore';
import { executeTool, TOOL_DEFINITIONS } from './tools';

interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

type ApiMessage =
  | { role: 'system' | 'user'; content: string }
  | { role: 'assistant'; content: string | null; tool_calls?: ToolCall[] }
  | { role: 'tool'; tool_call_id: string; content: string };

export interface CoachReply {
  text: string;
  actions: string[];
}

export class CoachError extends Error {
  constructor(
    message: string,
    readonly kind: 'no_key' | 'auth' | 'quota' | 'network' | 'server',
  ) {
    super(message);
  }
}

const HISTORY_TURNS = 16;
const MAX_TOOL_ROUNDS = 6;
const TIMEOUT_MS = 45_000;

async function callModel(messages: ApiMessage[], apiKey: string): Promise<ApiMessage & { role: 'assistant' }> {
  const { aiModel, aiBaseUrl } = useFitnessStore.getState().settings;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${aiBaseUrl.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: aiModel,
        messages,
        tools: TOOL_DEFINITIONS,
        tool_choice: 'auto',
        temperature: 0.5,
      }),
      signal: controller.signal,
    });
  } catch {
    throw new CoachError('Couldn\u2019t reach the AI service. Check your internet connection and try again.', 'network');
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    if (res.status === 401) throw new CoachError('The API key was rejected. Update it in Settings → AI coach.', 'auth');
    if (res.status === 429) {
      throw new CoachError('The AI account is out of credits or rate-limited. Try again in a minute.', 'quota');
    }
    if (res.status === 404 && body.includes('model')) {
      throw new CoachError('That AI model isn\u2019t available on this key. Change the model in Settings → AI coach.', 'server');
    }
    throw new CoachError(`The AI service returned an error (${res.status}). Try again shortly.`, 'server');
  }

  const json = await res.json();
  const message = json?.choices?.[0]?.message;
  if (!message) throw new CoachError('The AI service sent an empty reply.', 'server');
  return { role: 'assistant', content: message.content ?? null, tool_calls: message.tool_calls };
}

/** Runs one user turn, letting the model call app tools until it produces a final answer. */
export async function runCoachTurn(history: CoachMessage[], userText: string): Promise<CoachReply> {
  const { aiBaseUrl } = useFitnessStore.getState().settings;
  const isProxy = !aiBaseUrl.includes('api.openai.com');
  let token = await getApiKey();
  if (!token && isProxy) {
    const session = supabase ? (await supabase.auth.getSession()).data.session : null;
    token = session?.access_token ?? 'proxy';
  }
  if (!token) throw new CoachError('Add an API key in Settings → AI coach to start chatting.', 'no_key');

  const messages: ApiMessage[] = [
    { role: 'system', content: buildSystemPrompt(useFitnessStore.getState()) },
    ...history
      .filter((m) => !m.error)
      .slice(-HISTORY_TURNS)
      .map(
        (m): ApiMessage =>
          m.role === 'user'
            ? { role: 'user', content: m.text }
            : {
                role: 'assistant',
                content: m.actions?.length ? `${m.text}\n\n[Actions done: ${m.actions.join('; ')}]` : m.text,
              },
      ),
    { role: 'user', content: userText },
  ];

  const actions: string[] = [];
  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const reply = await callModel(messages, token);
    messages.push(reply);
    if (!reply.tool_calls?.length) return { text: reply.content?.trim() || 'Done!', actions };

    for (const call of reply.tool_calls) {
      let args: Record<string, unknown> = {};
      try {
        args = JSON.parse(call.function.arguments || '{}');
      } catch {
        // Malformed arguments are reported back so the model can retry.
      }
      const outcome = executeTool(call.function.name, args);
      if (outcome.action) actions.push(outcome.action);
      messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(outcome.result) });
    }
  }
  return { text: actions.length ? 'All done!' : 'Sorry, I got a bit stuck there. Could you rephrase?', actions };
}
