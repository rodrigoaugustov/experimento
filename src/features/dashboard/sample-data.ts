// Dados 100% sintéticos, apenas para demonstrar os componentes. Substitua pelos dados reais do MVP.
export const monthly = [
  { mes: 'Jan', receita: 42, custos: 30 }, { mes: 'Fev', receita: 48, custos: 31 }, { mes: 'Mar', receita: 53, custos: 34 },
  { mes: 'Abr', receita: 51, custos: 33 }, { mes: 'Mai', receita: 62, custos: 36 }, { mes: 'Jun', receita: 70, custos: 39 },
]

export const byChannel = [
  { canal: 'App', valor: 120 }, { canal: 'Web', valor: 95 }, { canal: 'Loja', valor: 70 }, { canal: 'Parceiros', valor: 45 },
]

export const share = [
  { name: 'Concluídos', value: 58 }, { name: 'Em andamento', value: 27 }, { name: 'Pendentes', value: 15 },
]

export type Task = { id: string; nome: string; responsavel: string; status: 'Concluído' | 'Em andamento' | 'Atrasado'; progresso: number }

export const tasks: Task[] = [
  { id: '1', nome: 'Mapear processo atual', responsavel: 'Ana Souza', status: 'Concluído', progresso: 100 },
  { id: '2', nome: 'Prototipar fluxo principal', responsavel: 'Bruno Lima', status: 'Em andamento', progresso: 65 },
  { id: '3', nome: 'Validar com usuários', responsavel: 'Carla Dias', status: 'Em andamento', progresso: 30 },
  { id: '4', nome: 'Integrar indicadores', responsavel: 'Diego Reis', status: 'Atrasado', progresso: 12 },
]
