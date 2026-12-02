# RUNBOOK

## Endereços
- Produção (URL pública estável): https://experimento-livid.vercel.app
- Apresentação: https://experimento-livid.vercel.app/apresentacao
- Catálogo de componentes: `/design-system` · Teste de infra: `/infra`
- Repositório: https://github.com/rodrigoaugustov/experimento

## Protocolo da dinâmica
Assim que o usuário apresentar o problema:

**Etapa 1 — Especificação rápida (≤ 5 min).** Problema central, público-alvo, proposta de valor, fluxo principal e o menor conjunto funcional que demonstra a solução. Registrar premissas em `MVP_BRIEF.md`. Não pergunte: assuma e registre.

**Etapa 2 — Implementação.** Adaptar identidade (`lib/brand.ts`, `--primary` em `index.css`); criar telas em `src/pages` + rotas em `App.tsx` + item em `components/layout/nav.ts`; schema via migration; dados sintéticos realistas; integrar via `src/services` + TanStack Query. Remova/oculte `/infra` quando não servir mais.

**Etapa 3 — Primeira publicação (meta: ≤ 30 min após o briefing).** `npm run check` → corrigir erros críticos → `npm run release`. Enviar a URL pública ao usuário imediatamente, dizendo o que já funciona. Não espere ficar completo.

**Etapa 4 — Refinamento.** Melhorar UI/UX; validar no celular (`npm run test:shots` e ver `screenshots/mobile-*.png`); funcionalidades de maior valor; corrigir problemas; republicar incrementalmente (mesma URL). Checkpoint (commit) a cada etapa.

**Etapa 5 — Apresentação.** Editar `features/presentation/content.ts`; confirmar o QR em `/apresentacao`; validar a URL; preparar roteiro de demo (60–90 s) em `MVP_BRIEF.md`; destacar benefícios e diferenciais.

## Operações
### Deploy
- `npm run release` (verificações + deploy + teste da URL pública). `npm run deploy` faz só o deploy.
- Alternativa: `git push origin main` (deploy automático, se o projeto Vercel estiver conectado ao GitHub). Reverter: `npx vercel rollback` ou `git revert` + release.
- A autenticação da CLI da Vercel fica no computador; `VERCEL_TOKEN` em `.env.local` é opcional.

### Banco (Supabase) — sem abrir o dashboard
Projeto dedicado: ref em `SUPABASE_PROJECT_REF` (`.env.local`). A CLI usa `SUPABASE_ACCESS_TOKEN` do `.env.local`; os scripts já o carregam. Para comandos avulsos: `npx supabase <cmd> --project-ref $SUPABASE_PROJECT_REF`.
- Migration: criar `supabase/migrations/<AAAAMMDDHHMMSS>_<nome>.sql` → `npm run db:push -- --dry-run` → `npm run db:push` → `npm run db:types`.
- `db:push` confere o projeto de destino e bloqueia `DROP/TRUNCATE/DELETE` sem `--allow-destructive` (que exige autorização do usuário).
- SQL pontual / dados sintéticos: use migration (reprodutível) ou o MCP/Management API se disponível.
- Edge Function: `supabase/functions/<nome>/index.ts` → `npx supabase functions deploy <nome> --project-ref $SUPABASE_PROJECT_REF --use-api` (sem Docker). Segredos: `npx supabase secrets set NOME=valor`.
- Storage: bucket privado `uploads` (pasta `<uid>/`), já com RLS. Novos buckets: migration em `storage.buckets` + políticas em `storage.objects`.
- Realtime: `alter publication supabase_realtime add table public.<tabela>` na migration; no cliente, `supabase.channel(...).on('postgres_changes', …)` (ver `features/infra/use-notes.ts`). A RLS vale para eventos.

### Autenticação
`VITE_AUTH_MODE` (variável na Vercel + `.env.local`):
- `public`: sem login, sem sessão (tabelas devem permitir `anon` explicitamente — evite escrita pública).
- `anonymous` (padrão): visitante criado automaticamente; persistência individual sem cadastro. Controle de abuso: limite de logins anônimos por IP (`rate_limit_anonymous_users`), elevado para **1000/h** porque os participantes compartilham o IP da rede corporativa (padrão da plataforma: 30/h, causa erro 429). Ajuste via Management API (`PATCH /v1/projects/<ref>/config/auth`) e, se houver abuso, ative CAPTCHA.
- `email`: e-mail e senha; envolva as telas com `<AuthGate>`. Confirmação de e-mail desativada nesta instância para facilitar cadastro rápido.
Alterar o modo exige novo deploy (variável de build): `npx vercel env add VITE_AUTH_MODE production --value anonymous --force --yes` e `npm run deploy`.
**Atenção (Windows):** defina variáveis da Vercel sempre com `--value`; enviar o valor por pipe no PowerShell 5 insere um caractere invisível (BOM) e quebra o app. Após o deploy, rode `E2E_BASE_URL=<url> npm test`; logo após um deploy a CDN pode levar alguns segundos e um teste pode falhar uma vez (há 1 retry).

### Modo demonstração
Sem `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` (ou `VITE_DEMO_MODE=true`), o app usa localStorage e mostra o selo "Modo demonstração". Para contingência: `VITE_DEMO_MODE=true` na Vercel + deploy.

### Testes
`npm test` (smoke, build local) · `E2E_BASE_URL=https://experimento-livid.vercel.app npm test` (URL publicada) · `npm run test:shots` (capturas).

## Segurança (resumo)
RLS em toda tabela; só chave publicável no cliente; nada de segredos em `VITE_*`; `.env.local` nunca é versionado; operações destrutivas e custos pedem autorização do usuário.
