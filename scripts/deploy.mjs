// Deploy de produção na Vercel, sem interação. Usa VERCEL_TOKEN se existir; senão, o login da CLI.
import { loadEnv, run, waitForUrl, fail } from './lib.mjs'

const env = loadEnv()
const args = ['--yes', 'vercel', 'deploy', '--prod', '--yes']
if (env.VERCEL_TOKEN) args.push('--token', env.VERCEL_TOKEN)
run('npx', args)

console.log(`Verificando ${env.PUBLIC_URL} …`)
if (!(await waitForUrl(env.PUBLIC_URL))) fail(`URL pública não respondeu: ${env.PUBLIC_URL}`)
console.log(`✔ Publicado: ${env.PUBLIC_URL}`)
