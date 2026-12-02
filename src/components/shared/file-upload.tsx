import { useRef, useState } from 'react'
import { FileText, UploadCloud, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Área de upload (arrastar/selecionar). Só entrega os arquivos via `onFiles`;
 * para enviar ao Supabase Storage use o bucket `uploads` em `<uid>/<arquivo>` (ver RUNBOOK.md).
 */
export function FileUpload({ onFiles, accept, multiple = true }: { onFiles?: (files: File[]) => void; accept?: string; multiple?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [over, setOver] = useState(false)

  const add = (list: FileList | null) => {
    if (!list?.length) return
    const next = multiple ? [...files, ...Array.from(list)] : [list[0]]
    setFiles(next)
    onFiles?.(next)
  }
  const remove = (i: number) => {
    const next = files.filter((_, idx) => idx !== i)
    setFiles(next)
    onFiles?.(next)
  }

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}
        className={cn('flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors hover:bg-accent/50', over && 'border-primary bg-accent')}>
        <UploadCloud className="size-7 text-muted-foreground" />
        <span className="text-sm font-medium">Toque para escolher arquivos</span>
        <span className="text-xs text-muted-foreground">ou arraste e solte aqui</span>
      </button>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { add(e.target.files); e.target.value = '' }} />
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, i) => (
            <li key={f.name + i} className="flex items-center gap-3 rounded-lg border p-2.5 text-sm">
              <FileText className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="text-xs text-muted-foreground">{Math.max(1, Math.round(f.size / 1024))} KB</span>
              <Button variant="ghost" size="icon" className="size-7" aria-label={`Remover ${f.name}`} onClick={() => remove(i)}><X className="size-4" /></Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
