import { Check } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export function ProgressBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm"><span>{label}</span><span className="tabular-nums text-muted-foreground">{value}%</span></div>
      <Progress value={value} />
    </div>
  )
}

/** Passos de um fluxo. `current` é o índice (0-based) do passo ativo. */
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex w-full items-start" aria-label="Etapas">
      {steps.map((s, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={s} className="relative flex flex-1 flex-col items-center gap-2 text-center" aria-current={active ? 'step' : undefined}>
            {i > 0 && <span className={cn('absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2 bg-border', (done || active) && 'bg-primary')} aria-hidden />}
            <span className={cn('relative z-10 grid size-8 place-items-center rounded-full border-2 bg-background text-sm font-medium transition-colors', done && 'border-primary bg-primary text-primary-foreground', active && 'border-primary text-primary')}>
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cn('text-xs', active ? 'font-medium' : 'text-muted-foreground')}>{s}</span>
          </li>
        )
      })}
    </ol>
  )
}
