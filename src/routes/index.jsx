import { createBrowserRouter, Navigate } from 'react-router'
import AppLayout from '../components/Layout/AppLayout/AppLayout'
import CategoriesPage from '../pages/CategoriesPage/CategoriesPage'
import DashboardPage from '../pages/DashboardPage/DashboardPage'
import MovementsPage from '../pages/MovementsPage/MovementsPage'
import ProductsPage from '../pages/ProductsPage/ProductsPage'
import ReplenishmentPage from '../pages/ReplenishmentPage/ReplenishmentPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'produtos', element: <ProductsPage /> },
      { path: 'categorias', element: <CategoriesPage /> },
      { path: 'movimentacoes', element: <MovementsPage /> },
      { path: 'reposicao', element: <ReplenishmentPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

export default router
