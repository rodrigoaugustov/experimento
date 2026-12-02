import { FunctionsHttpError } from '@supabase/supabase-js'
import { isDemoMode } from '@/lib/env'
import { requireSupabase } from '@/lib/supabase'

// Chamadas de IA passam pela Edge Function `ai` (chave do OpenRouter fica no servidor). Ver docs/AI.md.
export type AiTask = 'chat' | 'classify' | 'extract' | 'recommend' | 'analyze' | 'report'
export type ChatMessage = { role: 'user' | 'assistant'; content: string }
export type AiResult<T = unknown> = { text: string; data?: T; model: string }

/**
 * `input` (texto único) ou `messages` (conversa). `instructions` refina a tarefa
 * (ex.: categorias permitidas, campos a extrair). Tarefas classify/extract/recommend/analyze devolvem JSON em `data`.
 */
export async function askAI<T = unknown>(args: { task?: AiTask; input?: string; messages?: ChatMessage[]; instructions?: string }): Promise<AiResult<T>> {
  if (isDemoMode) throw new Error('IA indisponível no modo demonstração.')
  const { data, error } = await requireSupabase().functions.invoke('ai', { body: args })
  if (error) {
    if (error instanceof FunctionsHttpError) throw new Error((await error.context.json().catch(() => null))?.error ?? 'Falha na IA.')
    throw error
  }
  return data as AiResult<T>
}
