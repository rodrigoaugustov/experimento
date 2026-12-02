// Gera src/types/database.ts a partir do banco remoto.
import { writeFileSync } from 'node:fs'
import { loadEnv, need, run, fail } from './lib.mjs'

loadEnv()
need('SUPABASE_ACCESS_TOKEN')
const ref = need('SUPABASE_PROJECT_REF')

const r = run('npx', ['--yes', 'supabase', 'gen', 'types', 'typescript', '--project-id', ref, '--schema', 'public'], { capture: true })
if (!r.stdout.includes('export type Database')) fail(`Tipos não gerados:\n${r.stderr}`)
writeFileSync('src/types/database.ts', r.stdout)
console.log(`✔ src/types/database.ts atualizado (projeto ${ref})`)
