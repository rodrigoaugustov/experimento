import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Database, Sparkles, Trash2, Wifi } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/states'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthGate } from '@/features/auth/auth-gate'
import { useAuth } from '@/features/auth/auth-context'
import { useNotes } from '@/features/infra/use-notes'
import { env, isDemoMode } from '@/lib/env'

const schema = z.object({ title: z.string().trim().min(2, 'Informe ao menos 2 caracteres').max(120) })
type Values = z.infer<typeof schema>

/**
 * Teste de infraestrutura (facilmente removível): CRUD em `infra_notes` com RLS por usuário.
 * Para remover: apague esta página, `features/infra`, `services/notes.ts` e a rota em App.tsx.
 */
export default function InfraPage() {
  const { user } = useAuth()
  const { list, create, update, remove, seed } = useNotes()
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema) })

  const onSubmit = handleSubmit(async (v) => {
    await create.mutateAsync({ title: v.title })
    reset()
    toast.success('Nota criada')
  })

  return (
    <>
      <PageHeader title="Teste de infraestrutura" description="CRUD de exemplo no Supabase, isolado por usuário. Serve para validar banco, RLS e tempo real."
        actions={<Button variant="outline" onClick={() => seed.mutate(undefined, { onSuccess: (n) => toast.success(`${n} notas sintéticas criadas`) })} disabled={seed.isPending}><Sparkles className="size-4" />Dados sintéticos</Button>} />

      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs">
        <StatusBadge status={isDemoMode ? 'warning' : 'success'}>{isDemoMode ? 'Dados locais (demonstração)' : 'Supabase conectado'}</StatusBadge>
        <StatusBadge status="info">Auth: {env.authMode}</StatusBadge>
        {user && <span className="inline-flex items-center gap-1 text-muted-foreground"><Wifi className="size-3.5" />{user.is_anonymous ? 'visitante' : user.email} · <span data-testid="user-id">{user.id.slice(0, 8)}</span></span>}
      </div>

      <AuthGate>
        <form onSubmit={onSubmit} className="mb-6 flex items-start gap-2" noValidate>
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="title" className="sr-only">Título da nota</Label>
            <Input id="title" placeholder="Nova nota" className="h-11" {...register('title')} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>
          <Button type="submit" className="h-11" disabled={create.isPending}>Adicionar</Button>
        </form>

        {list.isLoading ? <LoadingState /> : list.isError ? <ErrorState description={String(list.error.message)} onRetry={() => list.refetch()} /> :
          list.data?.length === 0 ? <EmptyState title="Sem notas" description="Adicione uma nota ou gere dados sintéticos." action={<Database className="size-5 text-muted-foreground" />} /> : (
            <ul className="space-y-2" aria-label="Notas">
              {list.data?.map((n) => (
                <li key={n.id}>
                  <Card className="py-0"><CardContent className="flex items-center gap-3 p-3">
                    <Checkbox checked={n.done} aria-label={`Concluir ${n.title}`} onCheckedChange={(c) => update.mutate({ id: n.id, done: c === true })} />
                    <div className="min-w-0 flex-1">
                      <p className={n.done ? 'truncate text-muted-foreground line-through' : 'truncate'}>{n.title}</p>
                      {n.body && <p className="truncate text-xs text-muted-foreground">{n.body}</p>}
                    </div>
                    <ConfirmDialog title="Excluir nota?" description="Esta ação não pode ser desfeita." confirmLabel="Excluir" onConfirm={() => remove.mutate(n.id)}
                      trigger={<Button variant="ghost" size="icon" aria-label={`Excluir ${n.title}`}><Trash2 className="size-4" /></Button>} />
                  </CardContent></Card>
                </li>
              ))}
            </ul>
          )}
      </AuthGate>
    </>
  )
}
