import React from 'react';
import LoadingSpinner from './LoadingSpinner';

const DataTable = ({
  columns,
  data,
  onRowClick,
  loading = false,
  emptyMessage = 'No data found.',
}) => {
  if (loading) {
    return <LoadingSpinner message="Loading data..." />;
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-secondary-500 text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-secondary-200">
      <table className="min-w-full divide-y divide-secondary-200">
        <thead className="bg-secondary-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase tracking-wider"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-secondary-200">
          {data.map((row, rowIndex) => (
            <tr
              key={row.id || rowIndex}
              onClick={() => onRowClick?.(row)}
              className={`
                ${rowIndex % 2 === 1 ? 'bg-secondary-50/50' : ''}
                ${onRowClick ? 'cursor-pointer hover:bg-primary-50 transition-colors' : 'hover:bg-secondary-50 transition-colors'}
              `}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className="px-4 py-3 text-sm text-secondary-700 whitespace-nowrap"
                >
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
