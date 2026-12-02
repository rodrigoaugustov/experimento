import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { env, isDemoMode } from '@/lib/env'
import { supabase } from '@/lib/supabase'
import { notesService } from '@/services/notes'
import { useAuth } from '@/features/auth/auth-context'

const KEY = ['infra_notes']

/** Lista + mutações do CRUD de teste. Em tempo real: qualquer mudança remota (outro dispositivo) revalida a lista. */
export function useNotes() {
  const qc = useQueryClient()
  const { user, loading } = useAuth()
  // Sem sessão (ex.: modo email antes do login) a consulta seria negada pela RLS, então só roda com sessão.
  const ready = isDemoMode || env.authMode === 'public' || (!loading && !!user)
  const invalidate = () => qc.invalidateQueries({ queryKey: KEY })

  const list = useQuery({ queryKey: [...KEY, user?.id ?? 'anon'], queryFn: notesService.list, enabled: ready })

  useEffect(() => {
    if (!supabase || !user) return
    const channel = supabase
      .channel(`infra_notes:${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'infra_notes' }, invalidate)
      .subscribe()
    return () => { supabase!.removeChannel(channel) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const create = useMutation({ mutationFn: notesService.create, onSuccess: invalidate })
  const update = useMutation({ mutationFn: ({ id, ...patch }: { id: string; done?: boolean; title?: string; body?: string }) => notesService.update(id, patch), onSuccess: invalidate })
  const remove = useMutation({ mutationFn: notesService.remove, onSuccess: invalidate })
  const seed = useMutation({ mutationFn: () => notesService.seed(), onSuccess: invalidate })

  return { list, create, update, remove, seed }
}
