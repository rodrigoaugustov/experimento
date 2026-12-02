import { MutationCache, QueryClient } from '@tanstack/react-query'
import { notifyError } from './errors'

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: false } },
  mutationCache: new MutationCache({ onError: (e) => notifyError(e) }),
})
