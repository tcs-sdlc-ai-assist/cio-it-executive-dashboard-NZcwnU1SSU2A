'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { SPACING, BREAKPOINTS, GRID } from '../../constants/tokens';

/**
 * LayoutGrid component provides a responsive 12-column CSS Grid layout.
 * Collapses to a single column on mobile viewports.
 * Uses Canon India spacing tokens for consistent gap sizing.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Grid content (typically GridItem components)
 * @param {number} [props.columns=12] - Number of grid columns (1-12)
 * @param {string} [props.gap] - Gap between grid items (CSS value or spacing token key)
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @param {string} [props.ariaLabel] - Accessible label for the grid region
 * @returns {React.ReactElement} LayoutGrid element
 */
const LayoutGrid = ({
  children,
  columns = 12,
  gap,
  className,
  style,
  ariaLabel,
}) => {
  const safeColumns = Math.min(Math.max(Math.round(columns) || 12, 1), 12);

  const resolvedGap = resolveGap(gap);

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${safeColumns}, 1fr)`,
    gap: resolvedGap,
    width: '100%',
    maxWidth: GRID.maxWidth,
    margin: '0 auto',
    ...style,
  };

  return (
    <div
      role={ariaLabel ? 'region' : undefined}
      aria-label={ariaLabel || undefined}
      style={gridStyle}
      className={className || undefined}
      data-testid="layout-grid"
    >
      {children}
    </div>
  );
};

/**
 * Resolves a gap value from a spacing token key or returns the value as-is.
 *
 * @param {string} [gap] - Gap value or spacing token key
 * @returns {string} Resolved CSS gap value
 */
const resolveGap = (gap) => {
  if (!gap) {
    return SPACING.md;
  }

  if (SPACING[gap]) {
    return SPACING[gap];
  }

  return gap;
};

LayoutGrid.propTypes = {
  children: PropTypes.node.isRequired,
  columns: PropTypes.number,
  gap: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
  ariaLabel: PropTypes.string,
};

LayoutGrid.defaultProps = {
  columns: 12,
  gap: undefined,
  className: undefined,
  style: undefined,
  ariaLabel: undefined,
};

/**
 * GridItem component wraps content within a LayoutGrid, providing
 * configurable column span for desktop, tablet, and mobile breakpoints.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Grid item content
 * @param {number} [props.colSpan=1] - Number of columns to span on desktop
 * @param {number} [props.tabletColSpan] - Number of columns to span on tablet (defaults to colSpan)
 * @param {number} [props.mobileColSpan] - Number of columns to span on mobile (defaults to full width)
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} GridItem element
 */
const GridItem = ({
  children,
  colSpan = 1,
  tabletColSpan,
  mobileColSpan,
  className,
  style,
}) => {
  const safeColSpan = Math.min(Math.max(Math.round(colSpan) || 1, 1), 12);

  const itemStyle = {
    gridColumn: `span ${safeColSpan}`,
    minWidth: 0,
    ...style,
  };

  return (
    <div
      style={itemStyle}
      className={className || undefined}
      data-testid="layout-grid-item"
      data-col-span={safeColSpan}
      data-tablet-col-span={tabletColSpan || undefined}
      data-mobile-col-span={mobileColSpan || undefined}
    >
      {children}
    </div>
  );
};

GridItem.propTypes = {
  children: PropTypes.node.isRequired,
  colSpan: PropTypes.number,
  tabletColSpan: PropTypes.number,
  mobileColSpan: PropTypes.number,
  className: PropTypes.string,
  style: PropTypes.object,
};

GridItem.defaultProps = {
  colSpan: 1,
  tabletColSpan: undefined,
  mobileColSpan: undefined,
  className: undefined,
  style: undefined,
};

/**
 * Injects responsive grid styles into the document head.
 * Handles mobile and tablet breakpoint column collapsing.
 */
const GRID_STYLE_ID = 'layout-grid-responsive-styles';

const ensureResponsiveStyles = () => {
  if (typeof document === 'undefined') {
    return;
  }

  if (document.getElementById(GRID_STYLE_ID)) {
    return;
  }

  const styleElement = document.createElement('style');
  styleElement.id = GRID_STYLE_ID;
  styleElement.textContent = `
    @media (max-width: ${BREAKPOINTS.mobile - 1}px) {
      [data-testid="layout-grid"] {
        grid-template-columns: 1fr !important;
      }
      [data-testid="layout-grid-item"] {
        grid-column: span 1 !important;
      }
    }
    @media (min-width: ${BREAKPOINTS.mobile}px) and (max-width: ${BREAKPOINTS.tablet - 1}px) {
      [data-testid="layout-grid"] {
        grid-template-columns: repeat(6, 1fr) !important;
      }
      [data-testid="layout-grid-item"] {
        grid-column: span ${Math.min(6, 6)} !important;
      }
      [data-testid="layout-grid-item"][data-tablet-col-span="1"] { grid-column: span 1 !important; }
      [data-testid="layout-grid-item"][data-tablet-col-span="2"] { grid-column: span 2 !important; }
      [data-testid="layout-grid-item"][data-tablet-col-span="3"] { grid-column: span 3 !important; }
      [data-testid="layout-grid-item"][data-tablet-col-span="4"] { grid-column: span 4 !important; }
      [data-testid="layout-grid-item"][data-tablet-col-span="5"] { grid-column: span 5 !important; }
      [data-testid="layout-grid-item"][data-tablet-col-span="6"] { grid-column: span 6 !important; }
    }
  `;
  document.head.appendChild(styleElement);
};

/**
 * ResponsiveLayoutGrid is a wrapper around LayoutGrid that automatically
 * injects responsive CSS styles for mobile and tablet breakpoints.
 *
 * @param {object} props - Same props as LayoutGrid
 * @returns {React.ReactElement} LayoutGrid with responsive styles injected
 */
const ResponsiveLayoutGrid = (props) => {
  React.useEffect(() => {
    ensureResponsiveStyles();
  }, []);

  return <LayoutGrid {...props} />;
};

ResponsiveLayoutGrid.propTypes = LayoutGrid.propTypes;
ResponsiveLayoutGrid.defaultProps = LayoutGrid.defaultProps;

export { GridItem, ResponsiveLayoutGrid };
export default LayoutGrid;