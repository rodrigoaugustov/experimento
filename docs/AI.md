# IA no projeto (pronta para usar, não usada por padrão)

Gateway já publicado: Edge Function `ai` (`supabase/functions/ai`) → OpenRouter. A chave `OPEN_ROUTER_API` existe **só** nos secrets do Supabase e em `.env.local` (sem prefixo `VITE_`, portanto nunca vai ao navegador).
Modelo padrão: `anthropic/claude-haiku-5.5` (barato: ≈ US$ 0,10 / 0,50 por milhão de tokens entrada/saída). Trocar: `npx supabase secrets set AI_MODEL=<slug do OpenRouter> --project-ref $SUPABASE_PROJECT_REF`.

## Uso no frontend
```ts
import { useMutation } from '@tanstack/react-query'
import { askAI } from '@/services/ai'

const classify = useMutation({
  mutationFn: (texto: string) =>
    askAI<{ categoria: string; confianca: number }>({ task: 'classify', input: texto, instructions: 'Categorias: bug, duvida, elogio' }),
})
// classify.data?.data?.categoria
```
`askAI({ task, input | messages, instructions })` — erros viram `Error` com mensagem em português (use `notifyError`).

| task | uso | retorno |
|---|---|---|
| `chat` | conversa (`messages` com histórico) | `text` |
| `classify` | classificar texto (liste categorias em `instructions`) | `data` JSON `{categoria, confianca, justificativa}` |
| `extract` | extrair campos (liste-os em `instructions`) | `data` JSON |
| `recommend` | recomendações priorizadas | `data` `{recomendacoes:[…]}` |
| `analyze` | analisar documento (cole o texto em `input`) | `data` `{resumo, pontos_de_atencao, proximos_passos}` |
| `report` | relatório em markdown a partir de dados | `text` |

Para prompts específicos do problema, ajuste `TASKS` em `supabase/functions/ai/index.ts` (ou use `instructions`) e republique:
`npx supabase functions deploy ai --project-ref $SUPABASE_PROJECT_REF --use-api`.
Documentos: leia o texto no cliente (ou envie ao bucket `uploads` em `<uid>/…` e leia na função) e mande em `input` (máx. 12 000 caracteres).

## Proteções embutidas
- Exige sessão válida (`verify_jwt` + `auth.getUser`); funciona com visitantes anônimos.
- Limite por usuário: 8 chamadas/min e 150/dia (tabela `ai_calls`, só acessível pelo service role) → HTTP 429. Ajuste as constantes no topo da função.
- Entrada ≤ 12 000 caracteres, ≤ 20 mensagens, saída ≤ 1024 tokens.
- Não permitido no modo demonstração (sem Supabase).
- Recomendado (ação sua no painel do OpenRouter): definir um **limite de gasto** na chave. O limite por usuário não impede muitos visitantes distintos.

## Regras para agentes
- Só use IA se o problema exigir; o fluxo principal não pode depender dela (trate falha com `ErrorState` e ofereça caminho manual).
- Nunca coloque chaves em `VITE_*`, no código ou em logs. Não troque para modelo mais caro sem autorização do usuário.
- Cada chamada tem custo (pequeno): não faça loops nem testes automatizados que chamem a IA.
