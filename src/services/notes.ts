import { requireSupabase } from '@/lib/supabase'
import { isDemoMode } from '@/lib/env'
import type { Database } from '@/types/database'

export type Note = Database['public']['Tables']['infra_notes']['Row']

// Exemplo de serviço: consulta, inserção, atualização e exclusão. Em modo demonstração usa localStorage.
const LOCAL_KEY = 'demo:infra_notes'
const readLocal = (): Note[] => JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]')
const writeLocal = (n: Note[]) => localStorage.setItem(LOCAL_KEY, JSON.stringify(n))

export const notesService = {
  async list(): Promise<Note[]> {
    if (isDemoMode) return readLocal()
    const { data, error } = await requireSupabase().from('infra_notes').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data
  },
  async create(input: { title: string; body?: string }): Promise<Note> {
    if (isDemoMode) {
      const now = new Date().toISOString()
      const note: Note = { id: crypto.randomUUID(), owner_id: 'local', title: input.title, body: input.body ?? '', done: false, created_at: now, updated_at: now }
      writeLocal([note, ...readLocal()])
      return note
    }
    const { data, error } = await requireSupabase().from('infra_notes').insert(input).select().single()
    if (error) throw error
    return data
  },
  async update(id: string, patch: Partial<Pick<Note, 'title' | 'body' | 'done'>>): Promise<void> {
    if (isDemoMode) return writeLocal(readLocal().map((n) => (n.id === id ? { ...n, ...patch, updated_at: new Date().toISOString() } : n)))
    const { error } = await requireSupabase().from('infra_notes').update(patch).eq('id', id)
    if (error) throw error
  },
  async remove(id: string): Promise<void> {
    if (isDemoMode) return writeLocal(readLocal().filter((n) => n.id !== id))
    const { error } = await requireSupabase().from('infra_notes').delete().eq('id', id)
    if (error) throw error
  },
  async seed(): Promise<number> {
    if (isDemoMode) {
      for (const t of ['Revisar indicadores do trimestre', 'Alinhar prioridades com a equipe', 'Validar protótipo no celular']) await this.create({ title: t, body: 'Dado sintético.' })
      return 3
    }
    const { data, error } = await requireSupabase().rpc('infra_seed_notes')
    if (error) throw error
    return data as number
  },
}
