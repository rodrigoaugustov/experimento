# Caminho para funcionalidades de IA (não implementado)

Regra: **chaves e chamadas a provedores ficam só em Edge Functions**. O navegador chama a função com `supabase.functions.invoke`, que envia o JWT do usuário.
Antes de usar um provedor pago, peça autorização ao usuário (custo).

## Passo a passo (≈10 min)
1. Segredo do provedor: `npx supabase secrets set ANTHROPIC_API_KEY=... --project-ref $SUPABASE_PROJECT_REF` (nunca em `VITE_*`).
2. Crie `supabase/functions/ai/index.ts` copiando `supabase/functions/health` e usando `_shared/cors.ts`. Mantenha `verify_jwt = true` (padrão) para exigir sessão.
3. Valide a entrada com zod, limite o tamanho do texto e responda JSON.
4. Publique: `npx supabase functions deploy ai --project-ref $SUPABASE_PROJECT_REF --use-api`.
5. No frontend: `const { data, error } = await supabase.functions.invoke('ai', { body: { task, input } })`, dentro de um `useMutation` (TanStack Query).

## Esqueleto
```ts
import { corsHeaders, json } from '../_shared/cors.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  const { task, input } = await req.json()
  const prompts: Record<string, string> = {
    chat: 'Responda de forma objetiva.',
    classify: 'Classifique o texto em uma categoria e devolva JSON {"categoria","confianca"}.',
    extract: 'Extraia os campos pedidos e devolva JSON.',
    recommend: 'Gere 3 recomendações priorizadas.',
    analyze: 'Resuma o documento e liste pontos de atenção.',
    report: 'Gere um relatório curto em markdown.',
  }
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 1024, system: prompts[task] ?? prompts.chat, messages: [{ role: 'user', content: String(input).slice(0, 8000) }] }),
  })
  const data = await res.json()
  return json({ text: data.content?.[0]?.text ?? '' }, res.ok ? 200 : 502)
})
```
Casos de uso (chat, classificação, extração, recomendações, análise de documentos, relatórios) são variações do campo `task`/prompt.
Para documentos: envie o arquivo ao bucket `uploads` (`<uid>/<arquivo>`) e leia o texto dentro da função.
Para fluxo principal não depender da IA: trate falha da função com `ErrorState` e mantenha alternativa manual.
