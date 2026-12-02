import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, json } from '../_shared/cors.ts'

// Gateway de IA (OpenRouter). A chave OPEN_ROUTER_API existe só nos secrets do Supabase, nunca no navegador.
// Exige sessão (verify_jwt) — inclui visitantes anônimos — e limita uso por usuário para proteger o custo.
// Modelo: secret AI_MODEL (opcional); padrão abaixo.
const DEFAULT_MODEL = 'anthropic/claude-haiku-5.5'
const MAX_CHARS = 12_000
const MAX_TOKENS = 1024
const LIMIT_PER_MINUTE = 8
const LIMIT_PER_DAY = 150

const TASKS: Record<string, { system: string; json: boolean }> = {
  chat: { system: 'Você é um assistente objetivo e útil. Responda em português do Brasil.', json: false },
  classify: { system: 'Classifique o texto. Responda somente JSON: {"categoria": string, "confianca": número de 0 a 1, "justificativa": string}.', json: true },
  extract: { system: 'Extraia do texto os campos solicitados nas instruções. Responda somente JSON; use null quando o dado não existir.', json: true },
  recommend: { system: 'Gere recomendações priorizadas e acionáveis. Responda somente JSON: {"recomendacoes": [{"titulo": string, "motivo": string, "prioridade": "alta"|"media"|"baixa"}]}.', json: true },
  analyze: { system: 'Analise o documento. Responda somente JSON: {"resumo": string, "pontos_de_atencao": string[], "proximos_passos": string[]}.', json: true },
  report: { system: 'Escreva um relatório curto e claro em markdown, em português do Brasil, a partir dos dados fornecidos.', json: false },
}

type Msg = { role: 'user' | 'assistant'; content: string }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405)

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  const { data: auth } = await admin.auth.getUser(token)
  if (!auth.user) return json({ error: 'Sessão inválida' }, 401)

  let body: { task?: string; input?: string; messages?: Msg[]; instructions?: string }
  try { body = await req.json() } catch { return json({ error: 'JSON inválido' }, 400) }

  const task = TASKS[body.task ?? 'chat']
  if (!task) return json({ error: `Tarefa desconhecida. Use: ${Object.keys(TASKS).join(', ')}` }, 400)

  const messages: Msg[] = body.messages?.length ? body.messages : [{ role: 'user', content: String(body.input ?? '') }]
  const valid = messages.length <= 20 && messages.every((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
  const size = messages.reduce((n, m) => n + (m.content?.length ?? 0), 0) + (body.instructions?.length ?? 0)
  if (!valid || size === 0 || size > MAX_CHARS) return json({ error: `Entrada inválida (máx. ${MAX_CHARS} caracteres, 20 mensagens)` }, 400)

  // Limite por usuário (tabela ai_calls, acessível só pelo service role).
  const now = Date.now()
  const since = (ms: number) => new Date(now - ms).toISOString()
  const count = async (ms: number) =>
    (await admin.from('ai_calls').select('id', { count: 'exact', head: true }).eq('user_id', auth.user!.id).gte('created_at', since(ms))).count ?? 0
  if ((await count(60_000)) >= LIMIT_PER_MINUTE || (await count(86_400_000)) >= LIMIT_PER_DAY) {
    return json({ error: 'Limite de uso atingido. Tente novamente em instantes.' }, 429)
  }
  await admin.from('ai_calls').insert({ user_id: auth.user.id })

  const system = [task.system, body.instructions ? `Instruções adicionais: ${body.instructions}` : ''].filter(Boolean).join('\n')
  const model = Deno.env.get('AI_MODEL') ?? DEFAULT_MODEL
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('OPEN_ROUTER_API')}`, 'Content-Type': 'application/json', 'X-Title': 'hackathon-mvp' },
    body: JSON.stringify({
      model,
      max_tokens: MAX_TOKENS,
      messages: [{ role: 'system', content: system }, ...messages],
      ...(task.json ? { response_format: { type: 'json_object' } } : {}),
    }),
  })
  if (!res.ok) {
    console.error('OpenRouter', res.status, (await res.text()).slice(0, 300))
    return json({ error: 'Falha ao consultar o provedor de IA' }, 502)
  }
  const out = await res.json()
  const text: string = out.choices?.[0]?.message?.content ?? ''
  let data: unknown
  if (task.json) { try { data = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')) } catch { /* devolve só o texto */ } }
  return json({ text, data, model: out.model ?? model, usage: out.usage })
})
