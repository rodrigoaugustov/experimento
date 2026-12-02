import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import { env, isDemoMode } from './env'

// Cliente único. Somente a chave publicável vai ao navegador; segredos ficam em .env.local (nunca versionado).
export const supabase = isDemoMode
  ? null
  : createClient<Database>(env.supabaseUrl!, env.supabaseKey!, {
      auth: { persistSession: true, autoRefreshToken: true },
    })

export function requireSupabase() {
  if (!supabase) throw new Error('Supabase não configurado (modo demonstração).')
  return supabase
}
