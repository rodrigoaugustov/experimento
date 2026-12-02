# experimento — starter de hackathon

React + Vite + TypeScript + Tailwind v4 + shadcn/ui · Supabase · Vercel. Mobile-first, tema claro/escuro, deploy público remoto.

- Produção: https://experimento-livid.vercel.app (apresentação em `/apresentacao`, componentes em `/design-system`)
- Para agentes: [AGENTS.md](AGENTS.md) · Operação: [RUNBOOK.md](RUNBOOK.md) · Briefing: [MVP_BRIEF.md](MVP_BRIEF.md) · IA: [docs/AI.md](docs/AI.md)

## Começar
```
npm install
cp .env.example .env.local   # preencher
npm run dev
```
Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `check`, `db:types`, `db:push`, `deploy`, `release`.

Ferramentas de agente: plugin Ponytail (`.claude/settings.json`) e ai-memory (`CLAUDE.md`, `.claude/skills/`).
