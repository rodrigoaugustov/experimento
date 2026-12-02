import { toast } from 'sonner'

/** Converte qualquer erro em mensagem curta para o usuário. */
export function errorMessage(error: unknown): string {
  if (!error) return 'Erro desconhecido.'
  if (typeof error === 'string') return error
  if (typeof error === 'object' && 'message' in error) return String((error as { message: unknown }).message)
  return 'Erro desconhecido.'
}

export function notifyError(error: unknown, fallback = 'Algo deu errado.') {
  console.error(error)
  toast.error(errorMessage(error) || fallback)
}
