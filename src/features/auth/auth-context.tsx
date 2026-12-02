import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { env, isDemoMode } from '@/lib/env'
import { supabase } from '@/lib/supabase'

type AuthState = {
  user: User | null
  session: Session | null
  loading: boolean
  signInWithPassword: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

/**
 * Sessão do Supabase. Modos (VITE_AUTH_MODE):
 *  - public: sem login, nenhuma sessão é criada.
 *  - anonymous: cria um visitante automaticamente (persistência individual sem cadastro).
 *  - email: e-mail e senha (use <AuthGate> para exigir login).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(!isDemoMode && env.authMode !== 'public')

  useEffect(() => {
    if (!supabase || env.authMode === 'public') return
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    supabase.auth.getSession().then(async ({ data: { session: s } }) => {
      if (!s && env.authMode === 'anonymous') {
        const { data: anon, error } = await supabase!.auth.signInAnonymously()
        if (error) console.error(error)
        setSession(anon?.session ?? null)
      } else {
        setSession(s)
      }
      setLoading(false)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      user: session?.user ?? null,
      session,
      loading,
      signInWithPassword: async (email, password) => {
        const { error } = await supabase!.auth.signInWithPassword({ email, password })
        if (error) throw error
      },
      signUp: async (email, password) => {
        const { error } = await supabase!.auth.signUp({ email, password })
        if (error) throw error
      },
      signOut: async () => {
        await supabase!.auth.signOut()
      },
    }),
    [session, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth fora do AuthProvider')
  return ctx
}
