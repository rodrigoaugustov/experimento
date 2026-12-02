import { useMemo, useState } from 'react'
import { Activity, CircleDollarSign, Clock, Users } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { AreaChartCard, BarChartCard, DonutChartCard } from '@/components/shared/charts'
import { DataTable } from '@/components/shared/data-table'
import { SearchInput, FilterChips } from '@/components/shared/search-filter'
import { StatusBadge, type Status } from '@/components/shared/status-badge'
import { EmptyState } from '@/components/shared/states'
import { Progress } from '@/components/ui/progress'
import { byChannel, monthly, share, tasks, type Task } from '@/features/dashboard/sample-data'
import { brand } from '@/lib/brand'

const statusMap: Record<Task['status'], Status> = { 'Concluído': 'success', 'Em andamento': 'info', 'Atrasado': 'danger' }
type Filter = 'todos' | Task['status']

/** Tela inicial: painel de exemplo com dados sintéticos. Substituir pelo fluxo principal do MVP. */
export default function HomePage() {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('todos')
  const rows = useMemo(
    () => tasks.filter((t) => (filter === 'todos' || t.status === filter) && (t.nome + t.responsavel).toLowerCase().includes(q.toLowerCase())),
    [q, filter],
  )

  return (
    <>
      <PageHeader title={brand.name} description={brand.tagline} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Receita" value="R$ 70 mil" delta={12} icon={CircleDollarSign} hint="vs. mês anterior" />
        <StatCard label="Usuários ativos" value="1.284" delta={8} icon={Users} hint="últimos 30 dias" />
        <StatCard label="Tempo médio" value="4,2 min" delta={-5} icon={Clock} hint="por atendimento" />
        <StatCard label="Eficiência" value="92%" delta={3} icon={Activity} hint="meta 90%" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2"><AreaChartCard title="Receita x custos (mil R$)" data={monthly} xKey="mes" series={['receita', 'custos']} /></div>
        <DonutChartCard title="Situação das entregas" data={share} />
        <div className="lg:col-span-3"><BarChartCard title="Volume por canal" data={byChannel} xKey="canal" series={['valor']} /></div>
      </div>
      <section className="mt-8 space-y-4">
        <h2 className="text-lg font-semibold">Entregas</h2>
        <SearchInput value={q} onChange={setQ} placeholder="Buscar tarefa ou responsável" />
        <FilterChips<Filter> value={filter} onChange={setFilter} options={[{ value: 'todos', label: 'Todos' }, { value: 'Concluído', label: 'Concluído' }, { value: 'Em andamento', label: 'Em andamento' }, { value: 'Atrasado', label: 'Atrasado' }]} />
        {rows.length === 0 ? <EmptyState description="Ajuste a busca ou os filtros." /> : (
          <DataTable rows={rows} rowKey={(t) => t.id} columns={[
            { key: 'nome', header: 'Tarefa', cell: (t) => t.nome },
            { key: 'resp', header: 'Responsável', cell: (t) => t.responsavel },
            { key: 'status', header: 'Status', cell: (t) => <StatusBadge status={statusMap[t.status]}>{t.status}</StatusBadge> },
            { key: 'prog', header: 'Progresso', cell: (t) => <div className="flex items-center gap-2"><Progress value={t.progresso} className="w-24" /><span className="text-xs tabular-nums">{t.progresso}%</span></div> },
          ]} />
        )}
      </section>
    </>
  )
}
