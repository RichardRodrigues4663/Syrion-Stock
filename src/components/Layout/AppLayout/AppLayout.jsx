import { useState } from 'react'
import { Outlet } from 'react-router'
import AssistantDock from '../../../features/assistant/components/AssistantDock/AssistantDock'
import AssistantPanel from '../../../features/assistant/components/AssistantPanel/AssistantPanel'
import useStock from '../../../hooks/useStock'
import { getLowStockProducts } from '../../../utils/inventory'
import Sidebar from '../Sidebar/Sidebar'
import Topbar from '../Topbar/Topbar'
import './AppLayout.css'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { products } = useStock()
  const lowStockCount = getLowStockProducts(products).length

  return (
    <div className="app-shell">
      <Sidebar
        open={menuOpen}
        lowStockCount={lowStockCount}
        onClose={() => setMenuOpen(false)}
      />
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
