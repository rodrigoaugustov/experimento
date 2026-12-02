// Aplica migrations pendentes no projeto Supabase de destino, com verificações de segurança.
//   npm run db:push                     aplica
//   npm run db:push -- --dry-run        só mostra o que seria aplicado
//   npm run db:push -- --allow-destructive   permite DROP/TRUNCATE/DELETE sem WHERE (use com cuidado)
import { readFileSync } from 'node:fs'
import { loadEnv, need, run, fail } from './lib.mjs'

loadEnv()
need('SUPABASE_ACCESS_TOKEN')
const ref = need('SUPABASE_PROJECT_REF')
const dry = process.argv.includes('--dry-run')
const allowDestructive = process.argv.includes('--allow-destructive')

// O frontend precisa apontar para o mesmo projeto que será alterado.
const urlHost = process.env.VITE_SUPABASE_URL ? new URL(process.env.VITE_SUPABASE_URL).hostname : ''
if (urlHost && !urlHost.startsWith(ref)) fail(`VITE_SUPABASE_URL (${urlHost}) não corresponde a SUPABASE_PROJECT_REF (${ref}). Abortando.`)
console.log(`Destino: projeto ${ref}`)

run('npx', ['--yes', 'supabase', 'link', '--project-ref', ref, '--yes'])
const plan = run('npx', ['--yes', 'supabase', 'db', 'push', '--dry-run'], { capture: true })
const out = plan.stdout + plan.stderr
console.log(out)

const pending = [...new Set(out.match(/\d{14}_[\w-]+\.sql/g) ?? [])]
const risky = /\b(drop\s+(table|schema|column)|truncate)\b|\bdelete\s+from\s+[\w."]+\s*;/i
for (const f of pending) {
  const sql = readFileSync(`supabase/migrations/${f}`, 'utf8').replace(/--.*$/gm, '')
  if (risky.test(sql) && !allowDestructive) fail(`${f} contém operação destrutiva. Revise e rode com --allow-destructive se for intencional.`)
}

if (dry) process.exit(0)
if (pending.length === 0) { console.log('✔ Nada a aplicar.'); process.exit(0) }
run('npx', ['--yes', 'supabase', 'db', 'push', '--yes'])
console.log('✔ Migrations aplicadas. Rode "npm run db:types" para atualizar os tipos.')
