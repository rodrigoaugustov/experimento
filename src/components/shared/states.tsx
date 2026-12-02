import type { ReactNode } from 'react'
import { AlertTriangle, Inbox, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

function StateBox({ icon, title, description, action }: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
      <div className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground">{icon}</div>
      <div>
        <p className="font-medium">{title}</p>
        {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ title = 'Nada por aqui ainda', description, action }: { title?: string; description?: string; action?: ReactNode }) {
  return <StateBox icon={<Inbox className="size-5" />} title={title} description={description} action={action} />
}

export function ErrorState({ title = 'Não foi possível carregar', description, onRetry }: { title?: string; description?: string; onRetry?: () => void }) {
  return (
    <StateBox
      icon={<AlertTriangle className="size-5 text-destructive" />}
      title={title}
      description={description}
      action={onRetry && <Button variant="outline" size="sm" onClick={onRetry}><RotateCw className="size-4" />Tentar de novo</Button>}
    />
  )
}

export function LoadingState({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
    </div>
  )
}

export function CardSkeleton() {
  return <Skeleton className="h-32 w-full rounded-xl" />
}
