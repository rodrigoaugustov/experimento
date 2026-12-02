import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Activity, ChevronDown, Plus, Users } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { AreaChartCard, BarChartCard, DonutChartCard, LineChartCard } from '@/components/shared/charts'
import { DataTable } from '@/components/shared/data-table'
import { SearchInput, FilterChips } from '@/components/shared/search-filter'
import { StatusBadge } from '@/components/shared/status-badge'
import { ProgressBar, Stepper } from '@/components/shared/progress-stepper'
import { Timeline } from '@/components/shared/timeline'
import { CardSkeleton, EmptyState, ErrorState, LoadingState } from '@/components/shared/states'
import { FileUpload } from '@/components/shared/file-upload'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { ResponsiveModal } from '@/components/shared/responsive-modal'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { byChannel, monthly, share, tasks } from '@/features/dashboard/sample-data'

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mb-10 scroll-mt-20">
      <h2 className="mb-4 border-b pb-2 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

/** Catálogo vivo dos componentes. Copie daqui o que precisar; nada aqui contém regra de negócio. */
export default function DesignSystemPage() {
  const [step, setStep] = useState(1)
  const [filter, setFilter] = useState('a')
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(false)

  return (
    <>
      <PageHeader title="Design system" description="Componentes reutilizáveis, tema claro/escuro e navegação mobile-first." />

      <Section id="cores" title="Cores e tipografia">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {['primary', 'secondary', 'accent', 'muted', 'success', 'warning', 'destructive', 'info', 'card', 'border'].map((c) => (
            <div key={c} className="space-y-1.5 text-xs"><div className="h-12 rounded-lg border" style={{ background: `var(--${c})` }} />{c}</div>
          ))}
        </div>
        <div className="mt-5 space-y-1"><p className="text-3xl font-semibold">Título principal</p><p className="text-xl font-medium">Subtítulo de seção</p><p>Texto de corpo para leitura confortável.</p><p className="text-sm text-muted-foreground">Texto de apoio, legendas e dicas.</p></div>
      </Section>

      <Section id="kpis" title="KPIs">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Receita" value="R$ 70 mil" delta={12} icon={Activity} hint="vs. mês anterior" />
          <StatCard label="Usuários" value="1.284" delta={8} icon={Users} />
          <StatCard label="Churn" value="2,1%" delta={-3} hint="meta 2%" />
          <StatCard label="NPS" value="71" delta={5} />
        </div>
      </Section>

      <Section id="graficos" title="Gráficos">
        <div className="grid gap-4 md:grid-cols-2">
          <LineChartCard title="Linha" data={monthly} xKey="mes" series={['receita', 'custos']} />
          <AreaChartCard title="Área" data={monthly} xKey="mes" series={['receita']} />
          <BarChartCard title="Barras" data={byChannel} xKey="canal" series={['valor']} />
          <DonutChartCard title="Rosca" data={share} />
        </div>
      </Section>

      <Section id="botoes" title="Botões, badges e feedback">
        <div className="flex flex-wrap items-center gap-2">
          <Button>Primário</Button><Button variant="secondary">Secundário</Button><Button variant="outline">Contorno</Button><Button variant="ghost">Discreto</Button><Button variant="destructive">Destrutivo</Button>
          <Button size="icon" aria-label="Adicionar"><Plus className="size-4" /></Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge status="success">Concluído</StatusBadge><StatusBadge status="info">Em andamento</StatusBadge><StatusBadge status="warning">Atenção</StatusBadge><StatusBadge status="danger">Atrasado</StatusBadge><StatusBadge>Rascunho</StatusBadge><Badge>Badge</Badge>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => toast.success('Salvo com sucesso')}>Toast sucesso</Button>
          <Button variant="outline" onClick={() => toast.error('Algo deu errado')}>Toast erro</Button>
          <Button variant="outline" onClick={() => toast.info('Informação útil')}>Toast info</Button>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost">Tooltip</Button></TooltipTrigger><TooltipContent>Dica rápida</TooltipContent></Tooltip>
        </div>
      </Section>

      <Section id="formularios" title="Formulários">
        <div className="grid max-w-xl gap-4">
          <div className="space-y-1.5"><Label htmlFor="ds-nome">Nome</Label><Input id="ds-nome" placeholder="Digite o nome" /></div>
          <div className="space-y-1.5"><Label htmlFor="ds-desc">Descrição</Label><Textarea id="ds-desc" placeholder="Detalhes…" /></div>
          <div className="space-y-1.5"><Label>Categoria</Label>
            <Select><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent><SelectItem value="a">Categoria A</SelectItem><SelectItem value="b">Categoria B</SelectItem></SelectContent></Select>
          </div>
          <div className="flex items-center gap-2"><Checkbox id="ds-ck" /><Label htmlFor="ds-ck">Aceito os termos</Label></div>
          <div className="flex items-center gap-2"><Switch id="ds-sw" /><Label htmlFor="ds-sw">Notificações</Label></div>
          <FileUpload />
        </div>
      </Section>

      <Section id="busca" title="Pesquisa, filtros e tabela">
        <div className="space-y-3">
          <SearchInput value={q} onChange={setQ} />
          <FilterChips value={filter} onChange={setFilter} options={[{ value: 'a', label: 'Todos' }, { value: 'b', label: 'Ativos' }, { value: 'c', label: 'Arquivados' }]} />
          <DataTable rows={tasks} rowKey={(t) => t.id} columns={[
            { key: 'n', header: 'Tarefa', cell: (t) => t.nome }, { key: 'r', header: 'Responsável', cell: (t) => t.responsavel }, { key: 's', header: 'Status', cell: (t) => t.status },
          ]} />
        </div>
      </Section>

      <Section id="navegacao" title="Abas, menus, modais e drawers">
        <Tabs defaultValue="um" className="mb-5">
          <TabsList><TabsTrigger value="um">Resumo</TabsTrigger><TabsTrigger value="dois">Detalhes</TabsTrigger><TabsTrigger value="tres">Histórico</TabsTrigger></TabsList>
          <TabsContent value="um" className="pt-3 text-sm text-muted-foreground">Conteúdo da aba Resumo.</TabsContent>
          <TabsContent value="dois" className="pt-3 text-sm text-muted-foreground">Conteúdo da aba Detalhes.</TabsContent>
          <TabsContent value="tres" className="pt-3 text-sm text-muted-foreground">Conteúdo da aba Histórico.</TabsContent>
        </Tabs>
        <div className="flex flex-wrap gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline">Menu<ChevronDown className="size-4" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent><DropdownMenuLabel>Ações</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem>Editar</DropdownMenuItem><DropdownMenuItem>Duplicar</DropdownMenuItem></DropdownMenuContent>
          </DropdownMenu>
          <ResponsiveModal open={modal} onOpenChange={setModal} title="Modal responsivo" description="Dialog no desktop, drawer no celular."
            trigger={<Button variant="outline">Modal / drawer</Button>}>
            <Button className="w-full" onClick={() => { setModal(false); toast.success('Confirmado') }}>Confirmar</Button>
          </ResponsiveModal>
          <Sheet>
            <SheetTrigger asChild><Button variant="outline">Painel lateral</Button></SheetTrigger>
            <SheetContent><SheetHeader><SheetTitle>Painel lateral</SheetTitle><SheetDescription>Filtros avançados, detalhes ou carrinho.</SheetDescription></SheetHeader></SheetContent>
          </Sheet>
          <ConfirmDialog title="Excluir item?" description="Esta ação não pode ser desfeita." confirmLabel="Excluir" onConfirm={() => toast.success('Excluído')} trigger={<Button variant="destructive">Confirmação</Button>} />
        </div>
      </Section>

      <Section id="progresso" title="Progresso, stepper e timeline">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-6">
            <ProgressBar label="Cadastro" value={72} /><ProgressBar label="Validação" value={35} />
            <Stepper steps={['Dados', 'Revisão', 'Envio', 'Pronto']} current={step} />
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setStep((s) => Math.max(0, s - 1))}>Voltar</Button><Button size="sm" onClick={() => setStep((s) => Math.min(4, s + 1))}>Avançar</Button></div>
          </div>
          <Timeline items={[{ time: '09:00', title: 'Briefing recebido', description: 'Problema e público definidos.' }, { time: '09:30', title: 'Primeira versão publicada' }, { time: '10:15', title: 'Refinamento no celular' }]} />
        </div>
      </Section>

      <Section id="estados" title="Estados">
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyState description="Nenhum item encontrado." /><ErrorState description="Falha de rede." onRetry={() => toast.info('Tentando novamente…')} />
          <LoadingState rows={2} /><div className="grid grid-cols-2 gap-3"><CardSkeleton /><CardSkeleton /></div>
        </div>
      </Section>
    </>
  )
}
