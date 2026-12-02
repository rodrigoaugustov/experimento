import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { LoadingState } from '@/components/shared/states'
import HomePage from '@/pages/home-page'
import NotFoundPage from '@/pages/not-found-page'

// Páginas secundárias carregam sob demanda para manter o primeiro carregamento rápido no celular.
const DesignSystemPage = lazy(() => import('@/pages/design-system-page'))
const InfraPage = lazy(() => import('@/pages/infra-page'))
const PresentationPage = lazy(() => import('@/pages/presentation-page'))

export default function App() {
  return (
    <Suspense fallback={<div className="p-6"><LoadingState /></div>}>
      <Routes>
        <Route path="/apresentacao" element={<PresentationPage />} />
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="infra" element={<InfraPage />} />
          <Route path="design-system" element={<DesignSystemPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
