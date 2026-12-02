import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type Status = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const styles: Record<Status, string> = {
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/15 text-warning-foreground dark:text-warning',
  danger: 'bg-destructive/12 text-destructive',
  info: 'bg-info/12 text-info',
  neutral: 'bg-muted text-muted-foreground',
}

export function StatusBadge({ status = 'neutral', children }: { status?: Status; children: React.ReactNode }) {
  return (
    <Badge variant="secondary" className={cn('gap-1.5 border-transparent font-medium', styles[status])}>
      <span className="size-1.5 rounded-full bg-current" />{children}
    </Badge>
  )
}
