import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/shared/states'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return <EmptyState title="Página não encontrada" description="O endereço não existe." action={<Button asChild><Link to="/">Voltar ao início</Link></Button>} />
}
