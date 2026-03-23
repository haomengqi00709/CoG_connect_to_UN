// @author Nishitha Thatha Anil
import React from 'react';
import { useTheme } from '../../../context/ThemeContext';

/**
 * DataTable Component
 * Flexible table component with theme support for displaying tabular data
 *
 * @param {Array} columns - Array of column definitions [{key, label, render?}]
 * @param {Array} data - Array of row objects
 * @param {Boolean} sortable - Enable column sorting
 * @param {String} emptyMessage - Message to show when no data
 */
const DataTable = ({
  columns = [],
  data = [],
  sortable = false,
  emptyMessage = 'No data available',
  className = '',
}) => {
  const { colors, isDark } = useTheme();
  const [sortConfig, setSortConfig] = React.useState({ key: null, direction: 'asc' });

  const handleSort = (columnKey) => {
    if (!sortable) return;

    let direction = 'asc';
    if (sortConfig.key === columnKey && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: columnKey, direction });
  };

  const sortedData = React.useMemo(() => {
    if (!sortConfig.key || !sortable) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === bValue) return 0;

      const comparison = aValue < bValue ? -1 : 1;
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [data, sortConfig, sortable]);

  if (!data || data.length === 0) {
    return (
      <div className={`text-center py-12 ${colors.textMuted}`}>
        <div className="text-4xl mb-4">📊</div>
        <p className="text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full">
        <thead>
          <tr
            className={`${isDark ? 'bg-slate-800/50' : 'bg-gray-50'} border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}
          >
            {columns.map((column, index) => (
              <th
                key={column.key || index}
                onClick={() => handleSort(column.key)}
                style={column.width ? { width: column.width } : undefined}
                className={`
                  px-4 py-4 text-left text-xs font-semibold uppercase tracking-wider
                  ${colors.textSecondary}
                  ${sortable && column.key ? 'cursor-pointer hover:' + colors.textPrimary : ''}
                `}
              >
                <div className="flex items-center space-x-2">
                  <span>{column.label}</span>
                  {sortable && sortConfig.key === column.key && (
                    <span className="text-sm">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700">
          {sortedData.map((row, rowIndex) => (
            <tr
              key={row.id || rowIndex}
              className={`
                transition-colors
                ${isDark ? 'hover:bg-slate-800/30' : 'hover:bg-gray-50'}
              `}
            >
              {columns.map((column, colIndex) => (
                <td
                  key={`${rowIndex}-${column.key || colIndex}`}
                  style={column.width ? { width: column.width, maxWidth: column.width } : undefined}
                  className={`px-4 py-4 text-sm break-words ${colors.textPrimary}`}
                >
                  {column.render ? column.render(row[column.key], row) : row[column.key] || '-'}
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
