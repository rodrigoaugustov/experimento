/** Modo de autenticação: 'public' (sem login), 'anonymous' (visitante), 'email' (e-mail e senha). */
export type AuthMode = 'public' | 'anonymous' | 'email'

export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  supabaseKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined,
  authMode: ((import.meta.env.VITE_AUTH_MODE as string | undefined) ?? 'anonymous') as AuthMode,
  forceDemo: import.meta.env.VITE_DEMO_MODE === 'true',
  publicUrl: import.meta.env.VITE_PUBLIC_URL as string | undefined,
}

/** Sem Supabase configurado (ou forçado), o app roda com dados locais, sinalizado na interface. */
export const isDemoMode = env.forceDemo || !env.supabaseUrl || !env.supabaseKey
