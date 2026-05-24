import React from 'react';
import { FaSort, FaSortUp, FaSortDown } from 'react-icons/fa';

const DataTable = ({ 
  columns, 
  data, 
  loading, 
  sortable = false, 
  onSort = () => {}, 
  emptyMessage = 'No data found' 
}) => {
  const [sortConfig, setSortConfig] = React.useState({ key: null, direction: null });

  const handleSort = (key) => {
    if (!sortable) return;
    
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    onSort(key, direction);
  };

  const getSortIcon = (key) => {
    if (!sortable) return null;
    if (sortConfig.key === key) {
      return sortConfig.direction === 'asc' ? <FaSortUp /> : <FaSortDown />;
    }
    return <FaSort />;
  };

  if (loading) {
    return (
      <div className="data-table-loading">
        <div className="spinner"></div>
        <p>Loading data...</p>
      </div>
    );
  }

  return (
    <div className="data-table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th 
                key={index} 
                onClick={() => col.sortable !== false && handleSort(col.accessor)}
                style={{ cursor: col.sortable !== false && sortable ? 'pointer' : 'default' }}
              >
                <div className="th-content">
                  {col.header}
                  {getSortIcon(col.accessor)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((col, colIndex) => (
                  <td key={colIndex}>
                    {col.cell ? col.cell(row[col.accessor], row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="empty-message">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;