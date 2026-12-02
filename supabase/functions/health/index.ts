import { corsHeaders, json } from '../_shared/cors.ts'

// Função mínima para validar o pipeline de Edge Functions. Pode ser removida.
Deno.serve((req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  return json({ ok: true, service: 'health', time: new Date().toISOString() })
})
