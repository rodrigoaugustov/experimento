import type { ReactNode } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']
type Row = Record<string, string | number>

const tooltipStyle = { background: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--popover-foreground)', fontSize: 12 }
const axis = { stroke: 'var(--muted-foreground)', fontSize: 12, tickLine: false, axisLine: false } as const

function ChartFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-base font-medium">{title}</CardTitle></CardHeader>
      <CardContent><div className="h-64 w-full">{children}</div></CardContent>
    </Card>
  )
}

type CartesianProps = { title: string; data: Row[]; xKey: string; series: string[] }

function Grid() { return <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} /> }

export function LineChartCard({ title, data, xKey, series }: CartesianProps) {
  return (
    <ChartFrame title={title}>
      <ResponsiveContainer><LineChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
        <Grid /><XAxis dataKey={xKey} {...axis} /><YAxis {...axis} /><Tooltip contentStyle={tooltipStyle} />
        {series.map((s, i) => <Line key={s} type="monotone" dataKey={s} stroke={COLORS[i % 5]} strokeWidth={2.5} dot={false} />)}
      </LineChart></ResponsiveContainer>
    </ChartFrame>
  )
}

export function AreaChartCard({ title, data, xKey, series }: CartesianProps) {
  return (
    <ChartFrame title={title}>
      <ResponsiveContainer><AreaChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
        <Grid /><XAxis dataKey={xKey} {...axis} /><YAxis {...axis} /><Tooltip contentStyle={tooltipStyle} />
        {series.map((s, i) => <Area key={s} type="monotone" dataKey={s} stroke={COLORS[i % 5]} fill={COLORS[i % 5]} fillOpacity={0.15} strokeWidth={2} />)}
      </AreaChart></ResponsiveContainer>
    </ChartFrame>
  )
}

export function BarChartCard({ title, data, xKey, series }: CartesianProps) {
  return (
    <ChartFrame title={title}>
      <ResponsiveContainer><BarChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
        <Grid /><XAxis dataKey={xKey} {...axis} /><YAxis {...axis} /><Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--accent)' }} />
        {series.map((s, i) => <Bar key={s} dataKey={s} fill={COLORS[i % 5]} radius={[6, 6, 0, 0]} />)}
      </BarChart></ResponsiveContainer>
    </ChartFrame>
  )
}

export function DonutChartCard({ title, data }: { title: string; data: { name: string; value: number }[] }) {
  return (
    <ChartFrame title={title}>
      <ResponsiveContainer><PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="85%" paddingAngle={3} stroke="none">
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % 5]} />)}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart></ResponsiveContainer>
    </ChartFrame>
  )
}
