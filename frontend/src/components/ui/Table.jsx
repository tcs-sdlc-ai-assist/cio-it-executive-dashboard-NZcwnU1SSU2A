'use client';

import React, { useState, useCallback, useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import { COLORS } from '../../constants/tokens';
import { getVisuallyHiddenStyle } from '../../utils/accessibility';

const SORT_DIRECTIONS = {
  NONE: 'none',
  ASC: 'ascending',
  DESC: 'descending',
};

/**
 * Compares two values for sorting purposes.
 *
 * @param {*} a - First value
 * @param {*} b - Second value
 * @param {string} direction - Sort direction ('ascending' or 'descending')
 * @returns {number} Comparison result
 */
const compareValues = (a, b, direction) => {
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;

  let comparison = 0;

  if (typeof a === 'string' && typeof b === 'string') {
    comparison = a.localeCompare(b);
  } else if (typeof a === 'number' && typeof b === 'number') {
    comparison = a - b;
  } else {
    comparison = String(a).localeCompare(String(b));
  }

  return direction === SORT_DIRECTIONS.DESC ? -comparison : comparison;
};

/**
 * Table component renders an accessible HTML data table with optional sorting,
 * filtering, keyboard navigation, and responsive horizontal scroll on mobile.
 *
 * @param {object} props
 * @param {Array<object>} props.columns - Column definitions: { key, label, sortable, render, align }
 * @param {Array<object>} props.data - Array of row data objects
 * @param {boolean} [props.filterable=false] - Whether to show a filter input
 * @param {string} [props.filterKey] - The data key to filter on (defaults to first column key)
 * @param {string} [props.ariaLabel] - Accessible label for the table
 * @param {boolean} [props.striped=true] - Whether to apply striped row styling
 * @param {boolean} [props.hoverable=true] - Whether to apply hover styling on rows
 * @param {boolean} [props.compact=false] - Whether to use compact row padding
 * @param {string} [props.emptyMessage='No data available'] - Message when data is empty
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} Table element
 */
const Table = ({
  columns,
  data,
  filterable = false,
  filterKey,
  ariaLabel,
  striped = true,
  hoverable = true,
  compact = false,
  emptyMessage = 'No data available',
  className,
  style,
}) => {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState(SORT_DIRECTIONS.NONE);
  const [filterValue, setFilterValue] = useState('');
  const [focusedCell, setFocusedCell] = useState({ row: 0, column: 0 });
  const tableRef = useRef(null);
  const filterInputRef = useRef(null);

  const safeColumns = useMemo(() => {
    if (!Array.isArray(columns) || columns.length === 0) {
      return [];
    }
    return columns;
  }, [columns]);

  const safeData = useMemo(() => {
    if (!Array.isArray(data)) {
      return [];
    }
    return data;
  }, [data]);

  const resolvedFilterKey = useMemo(() => {
    if (filterKey) return filterKey;
    if (safeColumns.length > 0) return safeColumns[0].key;
    return null;
  }, [filterKey, safeColumns]);

  const filteredData = useMemo(() => {
    if (!filterable || !filterValue.trim() || !resolvedFilterKey) {
      return safeData;
    }

    const lowerFilter = filterValue.toLowerCase().trim();

    return safeData.filter((row) => {
      const cellValue = row[resolvedFilterKey];
      if (cellValue === null || cellValue === undefined) return false;
      return String(cellValue).toLowerCase().includes(lowerFilter);
    });
  }, [safeData, filterable, filterValue, resolvedFilterKey]);

  const sortedData = useMemo(() => {
    if (!sortColumn || sortDirection === SORT_DIRECTIONS.NONE) {
      return filteredData;
    }

    return [...filteredData].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      return compareValues(aVal, bVal, sortDirection);
    });
  }, [filteredData, sortColumn, sortDirection]);

  const handleSort = useCallback((columnKey) => {
    if (sortColumn === columnKey) {
      if (sortDirection === SORT_DIRECTIONS.ASC) {
        setSortDirection(SORT_DIRECTIONS.DESC);
      } else if (sortDirection === SORT_DIRECTIONS.DESC) {
        setSortColumn(null);
        setSortDirection(SORT_DIRECTIONS.NONE);
      } else {
        setSortDirection(SORT_DIRECTIONS.ASC);
      }
    } else {
      setSortColumn(columnKey);
      setSortDirection(SORT_DIRECTIONS.ASC);
    }
  }, [sortColumn, sortDirection]);

  const handleHeaderKeyDown = useCallback((event, columnKey) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSort(columnKey);
    }
  }, [handleSort]);

  const handleFilterChange = useCallback((event) => {
    setFilterValue(event.target.value);
  }, []);

  const handleTableKeyDown = useCallback((event) => {
    const rowCount = sortedData.length + 1; // +1 for header
    const columnCount = safeColumns.length;

    if (columnCount === 0 || rowCount <= 1) return;

    let nextRow = focusedCell.row;
    let nextColumn = focusedCell.column;
    let handled = false;

    switch (event.key) {
    case 'ArrowUp':
      if (focusedCell.row > 0) {
        nextRow = focusedCell.row - 1;
        handled = true;
      }
      break;
    case 'ArrowDown':
      if (focusedCell.row < rowCount - 1) {
        nextRow = focusedCell.row + 1;
        handled = true;
      }
      break;
    case 'ArrowLeft':
      if (focusedCell.column > 0) {
        nextColumn = focusedCell.column - 1;
        handled = true;
      }
      break;
    case 'ArrowRight':
      if (focusedCell.column < columnCount - 1) {
        nextColumn = focusedCell.column + 1;
        handled = true;
      }
      break;
    case 'Home':
      if (event.ctrlKey) {
        nextRow = 0;
        nextColumn = 0;
      } else {
        nextColumn = 0;
      }
      handled = true;
      break;
    case 'End':
      if (event.ctrlKey) {
        nextRow = rowCount - 1;
        nextColumn = columnCount - 1;
      } else {
        nextColumn = columnCount - 1;
      }
      handled = true;
      break;
    default:
      return;
    }

    if (handled) {
      event.preventDefault();
      setFocusedCell({ row: nextRow, column: nextColumn });

      if (tableRef.current) {
        const selector = nextRow === 0
          ? `thead th:nth-child(${nextColumn + 1})`
          : `tbody tr:nth-child(${nextRow}) td:nth-child(${nextColumn + 1})`;
        const cell = tableRef.current.querySelector(selector);
        if (cell) {
          cell.focus();
        }
      }
    }
  }, [focusedCell, sortedData.length, safeColumns.length]);

  const getSortAriaSort = useCallback((columnKey) => {
    if (sortColumn !== columnKey || sortDirection === SORT_DIRECTIONS.NONE) {
      return 'none';
    }
    return sortDirection;
  }, [sortColumn, sortDirection]);

  const getSortIndicator = useCallback((columnKey) => {
    if (sortColumn !== columnKey || sortDirection === SORT_DIRECTIONS.NONE) {
      return ' ↕';
    }
    if (sortDirection === SORT_DIRECTIONS.ASC) {
      return ' ↑';
    }
    return ' ↓';
  }, [sortColumn, sortDirection]);

  const tableAriaLabel = ariaLabel || `Data table with ${safeColumns.length} columns and ${sortedData.length} rows`;

  const cellPadding = compact ? '6px 8px' : '10px 12px';

  const containerStyle = {
    width: '100%',
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
    ...style,
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    borderSpacing: 0,
    fontSize: 'var(--font-size-sm, 0.875rem)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-primary, #212529)',
  };

  const headerCellStyle = {
    padding: cellPadding,
    textAlign: 'left',
    fontWeight: 'var(--font-weight-semibold, 600)',
    fontSize: 'var(--font-size-xs, 0.75rem)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--color-text-secondary, #6C757D)',
    backgroundColor: 'var(--color-background-alt, #FAFAFA)',
    borderBottom: `2px solid ${COLORS.border}`,
    whiteSpace: 'nowrap',
    userSelect: 'none',
    position: 'sticky',
    top: 0,
    zIndex: 1,
  };

  const sortableHeaderStyle = {
    ...headerCellStyle,
    cursor: 'pointer',
    transition: 'var(--transition-fast, 150ms ease-in-out)',
  };

  const bodyCellStyle = {
    padding: cellPadding,
    textAlign: 'left',
    borderBottom: `1px solid ${COLORS.borderLight}`,
    verticalAlign: 'middle',
  };

  const getRowStyle = (index) => {
    const base = {};
    if (striped && index % 2 === 1) {
      base.backgroundColor = 'var(--color-background-alt, #FAFAFA)';
    }
    return base;
  };

  const hoverRowStyle = hoverable ? {
    transition: 'background-color var(--transition-fast, 150ms ease-in-out)',
  } : {};

  const filterContainerStyle = {
    marginBottom: 'var(--spacing-sm, 12px)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-xs, 8px)',
  };

  const filterInputStyle = {
    padding: '6px 10px',
    fontSize: 'var(--font-size-sm, 0.875rem)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-primary, #212529)',
    backgroundColor: 'var(--color-white, #FFFFFF)',
    border: `1px solid ${COLORS.border}`,
    borderRadius: 'var(--radius-base, 4px)',
    outline: 'none',
    minWidth: '200px',
    maxWidth: '320px',
    transition: 'border-color var(--transition-fast, 150ms ease-in-out)',
  };

  const emptyRowStyle = {
    padding: 'var(--spacing-xl, 32px) var(--spacing-md, 16px)',
    textAlign: 'center',
    color: 'var(--color-text-muted, #ADB5BD)',
    fontStyle: 'italic',
    fontSize: 'var(--font-size-sm, 0.875rem)',
  };

  const summaryStyle = {
    marginTop: 'var(--spacing-xs, 8px)',
    fontSize: 'var(--font-size-xs, 0.75rem)',
    color: 'var(--color-text-muted, #ADB5BD)',
  };

  const getCellAlign = (column) => {
    if (column.align) return column.align;
    return 'left';
  };

  const filterId = useMemo(() => {
    return `table-filter-${Math.random().toString(36).substring(2, 9)}`;
  }, []);

  if (safeColumns.length === 0) {
    return (
      <div
        style={containerStyle}
        className={className || undefined}
        data-testid="table-container"
      >
        <p style={emptyRowStyle}>No columns defined</p>
      </div>
    );
  }

  return (
    <div
      style={containerStyle}
      className={className || undefined}
      data-testid="table-container"
    >
      {filterable && (
        <div style={filterContainerStyle} data-testid="table-filter">
          <label
            htmlFor={filterId}
            style={{
              fontSize: 'var(--font-size-sm, 0.875rem)',
              fontWeight: 'var(--font-weight-medium, 500)',
              color: 'var(--color-text-secondary, #6C757D)',
              whiteSpace: 'nowrap',
            }}
          >
            Filter:
          </label>
          <input
            ref={filterInputRef}
            id={filterId}
            type="text"
            value={filterValue}
            onChange={handleFilterChange}
            placeholder={`Search by ${resolvedFilterKey || 'value'}...`}
            style={filterInputStyle}
            aria-label={`Filter table by ${resolvedFilterKey || 'value'}`}
            data-testid="table-filter-input"
          />
          {filterValue && (
            <span
              style={{
                fontSize: 'var(--font-size-xs, 0.75rem)',
                color: 'var(--color-text-muted, #ADB5BD)',
              }}
              aria-live="polite"
            >
              {sortedData.length} result{sortedData.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      <div
        role="region"
        aria-label={`${tableAriaLabel} — scrollable`}
        tabIndex={0}
        style={{ overflowX: 'auto' }}
      >
        <table
          ref={tableRef}
          role="grid"
          aria-label={tableAriaLabel}
          aria-rowcount={sortedData.length + 1}
          aria-colcount={safeColumns.length}
          style={tableStyle}
          onKeyDown={handleTableKeyDown}
          data-testid="table"
        >
          <thead>
            <tr>
              {safeColumns.map((column, colIndex) => {
                const isSortable = column.sortable !== false;
                const cellStyle = isSortable
                  ? { ...sortableHeaderStyle, textAlign: getCellAlign(column) }
                  : { ...headerCellStyle, textAlign: getCellAlign(column) };
                const isFocused = focusedCell.row === 0 && focusedCell.column === colIndex;

                if (isSortable) {
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      role="columnheader"
                      aria-sort={getSortAriaSort(column.key)}
                      aria-colindex={colIndex + 1}
                      tabIndex={isFocused ? 0 : -1}
                      style={cellStyle}
                      onClick={() => handleSort(column.key)}
                      onKeyDown={(e) => handleHeaderKeyDown(e, column.key)}
                      data-testid={`table-header-${column.key}`}
                    >
                      {column.label || column.key}
                      <span aria-hidden="true" style={{ opacity: 0.5 }}>
                        {getSortIndicator(column.key)}
                      </span>
                    </th>
                  );
                }

                return (
                  <th
                    key={column.key}
                    scope="col"
                    role="columnheader"
                    aria-colindex={colIndex + 1}
                    tabIndex={isFocused ? 0 : -1}
                    style={cellStyle}
                    data-testid={`table-header-${column.key}`}
                  >
                    {column.label || column.key}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedData.length === 0 ? (
              <tr>
                <td
                  colSpan={safeColumns.length}
                  style={emptyRowStyle}
                  data-testid="table-empty"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              sortedData.map((row, rowIndex) => {
                const rowStyle = {
                  ...getRowStyle(rowIndex),
                  ...hoverRowStyle,
                };

                return (
                  <tr
                    key={row.id !== undefined ? row.id : rowIndex}
                    style={rowStyle}
                    aria-rowindex={rowIndex + 2}
                    data-testid={`table-row-${rowIndex}`}
                    onMouseEnter={(e) => {
                      if (hoverable) {
                        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.04)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (hoverable) {
                        if (striped && rowIndex % 2 === 1) {
                          e.currentTarget.style.backgroundColor = 'var(--color-background-alt, #FAFAFA)';
                        } else {
                          e.currentTarget.style.backgroundColor = '';
                        }
                      }
                    }}
                  >
                    {safeColumns.map((column, colIndex) => {
                      const cellValue = row[column.key];
                      const isFocused = focusedCell.row === rowIndex + 1 && focusedCell.column === colIndex;
                      const cellAlignStyle = {
                        ...bodyCellStyle,
                        textAlign: getCellAlign(column),
                      };

                      const renderedValue = column.render
                        ? column.render(cellValue, row, rowIndex)
                        : (cellValue !== null && cellValue !== undefined ? String(cellValue) : '—');

                      return (
                        <td
                          key={column.key}
                          role="gridcell"
                          aria-colindex={colIndex + 1}
                          tabIndex={isFocused ? 0 : -1}
                          style={cellAlignStyle}
                          data-testid={`table-cell-${rowIndex}-${column.key}`}
                        >
                          {renderedValue}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div style={summaryStyle} aria-live="polite" data-testid="table-summary">
        {sortedData.length > 0
          ? `Showing ${sortedData.length} of ${safeData.length} row${safeData.length !== 1 ? 's' : ''}`
          : ''}
      </div>

      <div style={getVisuallyHiddenStyle()} data-testid="table-sr-summary">
        <p>
          {tableAriaLabel}. {sortedData.length} row{sortedData.length !== 1 ? 's' : ''} displayed.
          {sortColumn && sortDirection !== SORT_DIRECTIONS.NONE
            ? ` Sorted by ${sortColumn} ${sortDirection}.`
            : ''}
          {filterable && filterValue
            ? ` Filtered by "${filterValue}".`
            : ''}
        </p>
      </div>
    </div>
  );
};

Table.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string,
      sortable: PropTypes.bool,
      render: PropTypes.func,
      align: PropTypes.oneOf(['left', 'center', 'right']),
    })
  ).isRequired,
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  filterable: PropTypes.bool,
  filterKey: PropTypes.string,
  ariaLabel: PropTypes.string,
  striped: PropTypes.bool,
  hoverable: PropTypes.bool,
  compact: PropTypes.bool,
  emptyMessage: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
};

Table.defaultProps = {
  filterable: false,
  filterKey: undefined,
  ariaLabel: undefined,
  striped: true,
  hoverable: true,
  compact: false,
  emptyMessage: 'No data available',
  className: undefined,
  style: undefined,
};

export default Table;