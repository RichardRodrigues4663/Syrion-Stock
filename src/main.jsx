// Registra os tipos de gráfico usados pelo dashboard e pelo assistente.
import 'chart.js/auto'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles/tokens.css'
import './styles/global.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import AssistantHost from './context/AssistantHost'
import StockProvider from './context/StockProvider'
import { router } from './routes'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StockProvider>
      <AssistantHost>
        <RouterProvider router={router} />
      </AssistantHost>
    </StockProvider>
  </StrictMode>,
)
