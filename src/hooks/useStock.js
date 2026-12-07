import { useContext } from 'react'
import { StockContext } from '../context/stockContext'

export default function useStock() {
  const context = useContext(StockContext)

  if (!context) {
    throw new Error('useStock deve ser usado dentro de StockProvider.')
  }

  return context
}
