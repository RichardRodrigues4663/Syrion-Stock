import { Chart as ChartJS } from 'chart.js/auto'
import { Bar } from 'react-chartjs-2'
import './MovementTrendChart.css'

export default function MovementTrendChart({ trend }) {
  const data = {
    labels: trend.map((bucket) => bucket.label),
    datasets: [
      {
        label: 'Entradas',
        data: trend.map((bucket) => bucket.entries),
        backgroundColor: '#2f66f4',
        hoverBackgroundColor: '#1c4fd8',
        borderRadius: 5,
        maxBarThickness: 16,
      },
      {
        label: 'Saídas',
        data: trend.map((bucket) => bucket.exits),
        backgroundColor: '#f0b356',
        hoverBackgroundColor: '#d99a3a',
        borderRadius: 5,
        maxBarThickness: 16,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          boxWidth: 8,
          boxHeight: 8,
          usePointStyle: true,
          pointStyle: 'circle',
          color: '#64748b',
          font: { family: 'Inter', size: 11 },
        },
      },
      tooltip: {
        backgroundColor: '#0b1424',
        padding: 10,
        titleFont: { family: 'Inter', size: 12 },
        bodyFont: { family: 'Inter', size: 12 },
        displayColors: false,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#8a97ab', font: { family: 'Inter', size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: '#eef2f8' },
        border: { display: false },
        ticks: {
          color: '#8a97ab',
          font: { family: 'Inter', size: 11 },
          precision: 0,
        },
      },
    },
  }

  return (
    <div className="movement-trend-chart">
      <Bar data={data} options={options} />
    </div>
  )
}
