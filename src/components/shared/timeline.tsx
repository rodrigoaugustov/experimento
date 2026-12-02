export type TimelineItem = { title: string; description?: string; time: string }

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative space-y-6 border-l pl-6">
      {items.map((it) => (
        <li key={it.title + it.time} className="relative">
          <span className="absolute -left-[31px] top-1 size-2.5 rounded-full border-2 border-background bg-primary ring-2 ring-primary/20" aria-hidden />
          <p className="text-xs text-muted-foreground">{it.time}</p>
          <p className="font-medium">{it.title}</p>
          {it.description && <p className="text-sm text-muted-foreground">{it.description}</p>}
        </li>
      ))}
    </ol>
  )
}
