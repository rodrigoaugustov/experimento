// Release completo: tipos → lint → build → testes essenciais → deploy → verificação da URL pública.
// O deploy só acontece se tudo antes passar.
import { loadEnv, run, waitForUrl, fail } from './lib.mjs'

const env = loadEnv()
const step = (name, cmd, args) => { console.log(`\n▶ ${name}`); run(cmd, args) }

step('Verificação de tipos', 'npm', ['run', 'typecheck'])
step('Lint', 'npm', ['run', 'lint'])
step('Build', 'npm', ['run', 'build'])
step('Testes essenciais (build local)', 'npx', ['playwright', 'test', '--grep', '@smoke'])
step('Deploy em produção', 'npm', ['run', 'deploy'])

console.log('\n▶ Verificação da URL pública')
if (!(await waitForUrl(env.PUBLIC_URL))) fail(`URL pública indisponível: ${env.PUBLIC_URL}`)
process.env.E2E_BASE_URL = env.PUBLIC_URL
step('Testes essenciais (URL pública)', 'npx', ['playwright', 'test', '--grep', '@smoke', '--project=mobile', '--project=desktop'])
console.log(`\n✔ Release concluído: ${env.PUBLIC_URL}`)
