import { useState } from 'react'
import { Outlet } from 'react-router'
import useStock from '../../../hooks/useStock'
import { getLowStockProducts } from '../../../utils/inventory'
import AssistantDock from '../AssistantDock/AssistantDock'
import AssistantPanel from '../AssistantPanel/AssistantPanel'
import Sidebar from '../Sidebar/Sidebar'
import Topbar from '../Topbar/Topbar'
import './AppLayout.css'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { products } = useStock()
  const lowStockCount = getLowStockProducts(products).length

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} lowStockCount={lowStockCount} onClose={() => setMenuOpen(false)} />
      <div className="app-shell__main">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main className="app-shell__content">
          <Outlet />
        </main>
      </div>
      <AssistantDock />
      <AssistantPanel />
    </div>
  )
}
