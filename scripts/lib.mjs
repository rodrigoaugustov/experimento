// Utilitários dos scripts (Node ESM, não interativos, compatíveis com Windows/PowerShell).
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

/** URL pública estável (alias de produção na Vercel). Pode ser sobrescrita com PUBLIC_URL. */
export const DEFAULT_PUBLIC_URL = 'https://experimento-livid.vercel.app'

export function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    if (!existsSync(file)) continue
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"#\r\n]*)"?\s*$/)
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim()
    }
  }
  process.env.PUBLIC_URL ??= DEFAULT_PUBLIC_URL
  return process.env
}

export function need(name) {
  const v = process.env[name]
  if (!v) fail(`Variável ${name} ausente. Defina em .env.local (veja .env.example).`)
  return v
}

export function fail(msg) {
  console.error(`✖ ${msg}`)
  process.exit(1)
}

/** Executa um comando herdando o terminal. Encerra o processo se falhar (a menos que soft). */
export function run(cmd, args = [], { soft = false, capture = false } = {}) {
  const r = spawnSync(cmd, args, { stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit', shell: true, encoding: 'utf8', env: process.env })
  if (r.status !== 0 && !soft) fail(`Falhou: ${cmd} ${args.join(' ')}`)
  return r
}

export async function waitForUrl(url, { tries = 12, delayMs = 5000 } = {}) {
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { redirect: 'follow' })
      const html = await res.text()
      if (res.ok && html.includes('id="root"')) return true
    } catch { /* tenta de novo */ }
    await new Promise((r) => setTimeout(r, delayMs))
  }
  return false
}
