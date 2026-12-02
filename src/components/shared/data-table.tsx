import type { ReactNode } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Card } from '@/components/ui/card'

export type Column<T> = { key: string; header: string; cell: (row: T) => ReactNode; className?: string }

/** Tabela no desktop; lista de cards no celular. A primeira coluna vira o título do card. */
export function DataTable<T>({ columns, rows, rowKey }: { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string }) {
  const [first, ...rest] = columns
  return (
    <>
      <div className="hidden rounded-xl border md:block">
        <Table>
          <TableHeader>
            <TableRow>{columns.map((c) => <TableHead key={c.key} className={c.className}>{c.header}</TableHead>)}</TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={rowKey(r)}>{columns.map((c) => <TableCell key={c.key} className={c.className}>{c.cell(r)}</TableCell>)}</TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="space-y-3 md:hidden">
        {rows.map((r) => (
          <li key={rowKey(r)}>
            <Card className="gap-2 p-4">
              <div className="font-medium">{first.cell(r)}</div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {rest.map((c) => (
                  <div key={c.key}><dt className="text-xs text-muted-foreground">{c.header}</dt><dd>{c.cell(r)}</dd></div>
                ))}
              </dl>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}
