# AGENTS.md — instruções permanentes

Projeto: MVP de hackathon corporativa. O usuário opera **somente pelo celular** (remote control). Seja autônomo.
Stack: React + Vite + TypeScript + Tailwind v4 + shadcn/ui, Supabase (Postgres, Auth, Realtime, Storage, Edge Functions), Vercel. Sem Next.js, Docker ou backend dedicado.

## Prioridades (nesta ordem)
1. Entregar uma solução funcional.
2. Disponibilizar uma versão pública o mais cedo possível (meta: 1º deploy em até 30 min após receber o problema).
3. Excelente experiência mobile.
4. Priorizar o fluxo principal do usuário.
5. Refinar a experiência visual.
6. Funcionalidades secundárias só se sobrar tempo.

## Comportamento
- Trabalhe de forma autônoma. Não peça confirmação para decisões técnicas rotineiras e reversíveis.
- Resolva problemas de dependências e configuração você mesmo. Na ambiguidade, escolha a solução mais simples.
- Sem refatorações desnecessárias, sem abstrações prematuras, sem dependências novas sem justificativa.
- Nada de placeholders no fluxo principal: ele deve funcionar de verdade.
- Teste os fluxos implementados e corrija erros **antes** de publicar. Deploy incremental; preserve a última versão funcional.
- Nunca modifique projetos externos a este repositório e ao projeto Supabase/Vercel deste projeto.
- **Peça autorização** para: operações destrutivas, qualquer custo, alterações sensíveis (segurança, billing, domínios).
- Dados somente fictícios/sintéticos. Nada de informação corporativa confidencial.

## Comunicação (o usuário está no celular)
- Mensagens curtas. Sem perguntas técnicas desnecessárias. Informe decisões relevantes e bloqueios reais.
- Envie a **URL pública** após cada publicação relevante, dizendo o que está de fato disponível.
- Não declare sucesso sem validar a aplicação (build + teste + URL pública).

## Comandos
```
npm run dev | build | lint | typecheck | check
npm test                 # Playwright @smoke (build local); E2E_BASE_URL=<url> npm test testa a URL publicada
npm run test:shots       # capturas em screenshots/ (mobile e desktop) para análise visual
npm run db:push          # aplica migrations pendentes (verifica projeto de destino; --dry-run disponível)
npm run db:types         # regenera src/types/database.ts
npm run deploy           # deploy de produção (Vercel) + verifica URL
npm run release          # typecheck → lint → build → testes → deploy → verifica URL pública
```
Segredos ficam em `.env.local` (nunca versionar, nunca imprimir). `.env.example` lista as variáveis.

## Arquitetura (simples)
- `src/pages/` telas · `src/features/<dominio>/` lógica por domínio · `src/services/` acesso a dados · `src/lib/` cliente Supabase, env, erros.
- `src/components/ui/` shadcn (gerado; adicione com `npx shadcn@latest add <comp>`) · `components/shared/` blocos de produto (KPI, gráficos, tabela, estados…) · `components/layout/` shell e navegação (`nav.ts` define o menu).
- Catálogo visual em `/design-system`; apresentação em `/apresentacao` (conteúdo em `features/presentation/content.ts`).
- Identidade: `lib/brand.ts` e tokens em `src/index.css` (`--primary` etc.).
- `/infra` e `services/notes.ts` são só teste de infraestrutura: remova quando o MVP tiver telas reais.

## Banco de dados (Supabase)
- Mudanças de schema **sempre** via arquivo em `supabase/migrations/<timestamp>_<nome>.sql` + `npm run db:push` + `npm run db:types`.
- **RLS obrigatória** em toda tabela exposta. Padrão: `owner_id uuid default auth.uid()` e políticas `to authenticated using (owner_id = (select auth.uid()))`. Sem políticas de escrita pública. Compartilhamento só quando pedido, com política explícita.
- Visitantes anônimos têm o papel `authenticated`; para exigir conta real, filtre `(auth.jwt()->>'is_anonymous')::boolean is not true`.
- Views: `with (security_invoker = true)`. Funções: `set search_path = ''`, `security invoker` por padrão.
- Nunca desabilite RLS ou segurança para "contornar erro". Nunca use `service_role`/secret keys no frontend.
- Auth: `VITE_AUTH_MODE=public|anonymous|email` (padrão `anonymous`). Detalhes no RUNBOOK.
- Sem Supabase configurado/disponível o app entra em **modo demonstração** (localStorage, identificado na UI).

## IA (apenas quando o problema exigir)
Chamadas a provedores de IA somente em Edge Function (server-side). Ver `docs/AI.md`. Nunca exponha chaves no navegador; não contrate serviços nem gere custo sem autorização.

## Resiliência
- Deploy via CLI falhou → push em `main` dispara deploy pelo GitHub/Vercel (se conectado) ou `npx vercel deploy --prod --yes`.
- Funcionalidade nova quebrou algo → `git revert`/`vercel rollback` e republique; não bloqueie o MVP por item secundário.
- Biblioteca incompatível → use alternativa mais simples. Integração externa falhou → preserve o fluxo principal.
- Faça commits/checkpoints a cada etapa relevante.
