import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { toast } from 'sonner'
import { ArrowRight, Check, Copy, Target, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/layout/theme-toggle'
import { presentation as p } from '@/features/presentation/content'
import { env } from '@/lib/env'

/** Rota /apresentacao: tela cheia, pronta para projetar. O QR Code é gerado localmente com a URL pública real. */
export default function PresentationPage() {
  const url = (env.publicUrl ?? window.location.origin).replace(/\/$/, '')
  const [qr, setQr] = useState('')

  useEffect(() => {
    QRCode.toDataURL(url, { width: 360, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0b1020', light: '#ffffff' } }).then(setQr)
  }, [url])

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); toast.success('Link copiado') } catch { toast.error('Não foi possível copiar') }
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Badge variant="secondary">Apresentação</Badge>
        <ThemeToggle />
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-4 lg:grid-cols-[1.4fr_1fr] lg:items-start lg:gap-14">
        <section className="space-y-10">
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold leading-tight sm:text-6xl">{p.name}</h1>
            <p className="max-w-2xl text-lg text-muted-foreground sm:text-xl">{p.value}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border bg-card p-5"><Target className="mb-3 size-5 text-primary" /><h2 className="mb-1 font-semibold">Problema</h2><p className="text-sm text-muted-foreground">{p.problem}</p></div>
            <div className="rounded-2xl border bg-card p-5"><Users className="mb-3 size-5 text-primary" /><h2 className="mb-1 font-semibold">Público-alvo</h2><ul className="space-y-1 text-sm text-muted-foreground">{p.audience.map((a) => <li key={a}>{a}</li>)}</ul></div>
          </div>

          <div>
            <h2 className="mb-4 text-xl font-semibold">Principais funcionalidades</h2>
            <ul className="grid gap-3 sm:grid-cols-3">
              {p.features.map((f, i) => (
                <li key={f.title} className="rounded-2xl border bg-card p-5">
                  <span className="mb-3 grid size-7 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">{i + 1}</span>
                  <p className="font-medium">{f.title}</p><p className="mt-1 text-sm text-muted-foreground">{f.description}</p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-xl font-semibold">Benefícios esperados</h2>
            <ul className="flex flex-wrap gap-2">{p.benefits.map((b) => <li key={b} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground"><Check className="size-4" />{b}</li>)}</ul>
          </div>
        </section>

        <aside className="rounded-3xl border bg-card p-6 text-center shadow-sm lg:sticky lg:top-8">
          <p className="mb-4 text-sm font-medium text-muted-foreground">Aponte a câmera e experimente</p>
          <div className="mx-auto w-fit rounded-2xl bg-white p-3">
            {qr ? <img src={qr} alt={`QR Code para ${url}`} className="size-60 sm:size-72" /> : <div className="size-60 animate-pulse rounded-lg bg-muted sm:size-72" />}
          </div>
          <p className="mt-4 break-all text-sm text-muted-foreground" data-testid="public-url">{url}</p>
          <div className="mt-5 grid gap-2">
            <Button asChild size="lg"><Link to="/">Acessar o MVP<ArrowRight className="size-4" /></Link></Button>
            <Button variant="outline" size="lg" onClick={copy}><Copy className="size-4" />Copiar link</Button>
          </div>
        </aside>
      </main>
    </div>
  )
}
