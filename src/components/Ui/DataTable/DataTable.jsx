import EmptyState from '../EmptyState/EmptyState'
import './DataTable.css'

const ALIGN_CLASS = {
  right: 'text-end',
  center: 'text-center',
}

export default function DataTable({
  columns,
  rows,
  getRowKey = (row) => row.id,
  emptyTitle = 'Nenhum registro encontrado',
  emptyMessage = 'Ajuste os filtros ou cadastre um novo registro.',
  emptyIcon = 'box',
  compact = false,
  className = '',
}) {
  return (
    <div
      className={`table-responsive data-table${compact ? ' data-table--compact' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      <table className={`table table-hover align-middle mb-0${compact ? ' table-sm' : ''}`}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={ALIGN_CLASS[column.align]}
                style={column.width ? { width: column.width } : undefined}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="p-0">
                <EmptyState icon={emptyIcon} title={emptyTitle} message={emptyMessage} />
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={getRowKey(row)}>
                {columns.map((column) => (
                  <td key={column.key} className={ALIGN_CLASS[column.align]}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
