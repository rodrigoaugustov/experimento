import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LoadingState } from '@/components/shared/states'
import { env, isDemoMode } from '@/lib/env'
import { notifyError } from '@/lib/errors'
import { useAuth } from './auth-context'

const schema = z.object({ email: z.email('E-mail inválido'), password: z.string().min(6, 'Mínimo de 6 caracteres') })
type Values = z.infer<typeof schema>

/** Aguarda a sessão; exige login por e-mail/senha apenas quando VITE_AUTH_MODE=email. Modo public/demo: só renderiza os filhos. */
export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading, signInWithPassword, signUp } = useAuth()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) })

  if (isDemoMode || env.authMode === 'public') return <>{children}</>
  if (loading) return <LoadingState rows={1} /> // evita enviar dados antes de a sessão existir (RLS negaria)
  if (env.authMode === 'anonymous' || user) return <>{children}</>

  const submit = async (v: Values) => {
    try {
      if (mode === 'in') await signInWithPassword(v.email, v.password)
      else { await signUp(v.email, v.password); toast.success('Conta criada.') }
    } catch (e) { notifyError(e) }
  }

  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader><CardTitle>{mode === 'in' ? 'Entrar' : 'Criar conta'}</CardTitle><CardDescription>Use e-mail e senha.</CardDescription></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          <div className="space-y-1.5"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" {...register('email')} />{errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}</div>
          <div className="space-y-1.5"><Label htmlFor="password">Senha</Label><Input id="password" type="password" autoComplete="current-password" {...register('password')} />{errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}</div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>{mode === 'in' ? 'Entrar' : 'Cadastrar'}</Button>
          <button type="button" className="w-full text-center text-sm text-muted-foreground underline-offset-4 hover:underline" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>
            {mode === 'in' ? 'Não tenho conta' : 'Já tenho conta'}
          </button>
        </form>
      </CardContent>
    </Card>
  )
}
