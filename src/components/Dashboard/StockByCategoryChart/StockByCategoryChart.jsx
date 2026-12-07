import { Chart as ChartJS } from 'chart.js/auto'
import { Doughnut } from 'react-chartjs-2'
import { formatCurrency } from '../../../utils/formatters'
import './StockByCategoryChart.css'

const PALETTE = ['#2f66f4', '#6d5bf0', '#0e8aa8', '#12a150', '#f0b356', '#94a3b8']

export default function StockByCategoryChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)

  const chartData = {
    labels: data.map((item) => item.name),
    datasets: [
      {
        data: data.map((item) => Math.round(item.value)),
        backgroundColor: data.map((_, index) => PALETTE[index % PALETTE.length]),
        borderWidth: 0,
        hoverOffset: 5,
        spacing: 2,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0b1424',
        padding: 10,
        displayColors: false,
        callbacks: {
          label: (context) => formatCurrency(context.parsed),
        },
      },
    },
  }

  return (
    <div className="category-chart">
      <div className="category-chart__canvas">
        <Doughnut data={chartData} options={options} />
        <div className="category-chart__center">
          <span>Valor total</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
      </div>

      <ul className="category-chart__legend">
        {data.map((item, index) => (
          <li key={item.id} className="category-chart__legend-item">
            <span
              className="category-chart__dot"
              style={{ background: PALETTE[index % PALETTE.length] }}
            />
            <span className="category-chart__name">{item.name}</span>
            <span className="category-chart__value">{formatCurrency(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
