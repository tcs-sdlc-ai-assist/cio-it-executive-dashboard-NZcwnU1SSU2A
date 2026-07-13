'use client';

import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { COLORS } from '../../constants/tokens';
import { RAG_STATUS } from '../../constants/enums';
import { formatCurrency, formatNumber, formatPercentage, clampValue } from '../../utils/formatters';
import { getVisuallyHiddenStyle } from '../../utils/accessibility';

const SIZES = {
  sm: {
    height: '8px',
    fontSize: 'var(--font-size-xs, 0.75rem)',
    labelFontSize: 'var(--font-size-xs, 0.75rem)',
    valueFontSize: 'var(--font-size-sm, 0.875rem)',
    borderRadius: 'var(--radius-sm, 2px)',
    gap: '6px',
    padding: '8px',
  },
  md: {
    height: '12px',
    fontSize: 'var(--font-size-sm, 0.875rem)',
    labelFontSize: 'var(--font-size-sm, 0.875rem)',
    valueFontSize: 'var(--font-size-md, 1.125rem)',
    borderRadius: 'var(--radius-base, 4px)',
    gap: '8px',
    padding: '12px',
  },
  lg: {
    height: '18px',
    fontSize: 'var(--font-size-base, 1rem)',
    labelFontSize: 'var(--font-size-base, 1rem)',
    valueFontSize: 'var(--font-size-lg, 1.25rem)',
    borderRadius: 'var(--radius-md, 6px)',
    gap: '10px',
    padding: '16px',
  },
};

const COLOR_MAP = {
  green: COLORS.successGreen,
  Green: COLORS.successGreen,
  [RAG_STATUS.GREEN]: COLORS.successGreen,
  amber: COLORS.warningAmber,
  Amber: COLORS.warningAmber,
  [RAG_STATUS.AMBER]: COLORS.warningAmber,
  red: COLORS.dangerRed,
  Red: COLORS.dangerRed,
  [RAG_STATUS.RED]: COLORS.dangerRed,
  info: COLORS.info,
  canon: COLORS.canonRed,
  default: COLORS.canonRed,
};

const resolveColor = (color) => {
  if (!color || typeof color !== 'string') {
    return COLOR_MAP.default;
  }
  if (color.startsWith('#') || color.startsWith('rgb') || color.startsWith('hsl') || color.startsWith('var(')) {
    return color;
  }
  return COLOR_MAP[color] || COLOR_MAP.default;
};

const formatValue = (value, unit) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }

  if (unit === 'currency' || unit === '$') {
    return formatCurrency(value);
  }
  if (unit === 'percentage' || unit === '%') {
    return formatPercentage(value);
  }
  if (unit) {
    return `${formatNumber(value)}${unit}`;
  }
  return formatNumber(value);
};

/**
 * Tracker component renders a visual gauge/progress indicator for displaying
 * cumulative metrics such as savings delivered or benefits realized.
 * Shows current vs target values with percentage achieved.
 * Fully accessible with ARIA progressbar role.
 *
 * @param {object} props
 * @param {number} props.current - Current achieved value
 * @param {number} props.target - Target value
 * @param {string} [props.label] - Label describing the metric being tracked
 * @param {string} [props.unit] - Unit for formatting ('currency', '$', 'percentage', '%', or custom suffix)
 * @param {string} [props.color='canon'] - Gauge color (RAG status, named color, or CSS color value)
 * @param {string} [props.ariaLabel] - Accessible label for the tracker
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Size variant
 * @param {boolean} [props.showValues=true] - Whether to display current and target values
 * @param {boolean} [props.showPercentage=true] - Whether to display the percentage achieved
 * @param {boolean} [props.animated=false] - Whether to animate the gauge fill
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} Tracker element
 */
const Tracker = ({
  current,
  target,
  label,
  unit,
  color = 'canon',
  ariaLabel,
  size = 'md',
  showValues = true,
  showPercentage = true,
  animated = false,
  className,
  style,
}) => {
  const sizeConfig = SIZES[size] || SIZES.md;
  const resolvedColor = resolveColor(color);

  const safeCurrent = useMemo(() => {
    if (current === null || current === undefined || isNaN(current)) {
      return 0;
    }
    return current;
  }, [current]);

  const safeTarget = useMemo(() => {
    if (target === null || target === undefined || isNaN(target)) {
      return 0;
    }
    return target;
  }, [target]);

  const percentage = useMemo(() => {
    if (safeTarget === 0) {
      return 0;
    }
    const pct = (safeCurrent / safeTarget) * 100;
    return Math.round(clampValue(pct, 0, 100) * 100) / 100;
  }, [safeCurrent, safeTarget]);

  const formattedCurrent = useMemo(() => formatValue(safeCurrent, unit), [safeCurrent, unit]);
  const formattedTarget = useMemo(() => formatValue(safeTarget, unit), [safeTarget, unit]);
  const formattedPercentage = useMemo(() => `${Math.round(percentage)}%`, [percentage]);

  const accessibleLabel = ariaLabel || `${label || 'Tracker'}: ${formattedCurrent} of ${formattedTarget} (${formattedPercentage})`;

  const containerStyle = {
    width: '100%',
    ...style,
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: sizeConfig.gap,
  };

  const labelStyle = {
    fontSize: sizeConfig.labelFontSize,
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: 'var(--color-text-primary, #212529)',
    margin: 0,
  };

  const percentageStyle = {
    fontSize: sizeConfig.valueFontSize,
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: resolvedColor,
    margin: 0,
    flexShrink: 0,
  };

  const trackStyle = {
    width: '100%',
    height: sizeConfig.height,
    backgroundColor: 'var(--color-grey-light, #E0E0E0)',
    borderRadius: sizeConfig.borderRadius,
    overflow: 'hidden',
    position: 'relative',
  };

  const fillStyle = {
    height: '100%',
    width: `${percentage}%`,
    backgroundColor: resolvedColor,
    borderRadius: sizeConfig.borderRadius,
    transition: animated ? 'width 600ms ease-in-out' : 'none',
    minWidth: percentage > 0 ? '2px' : '0',
  };

  const valuesContainerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: sizeConfig.gap,
  };

  const currentValueStyle = {
    fontSize: sizeConfig.fontSize,
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-primary, #212529)',
  };

  const targetValueStyle = {
    fontSize: sizeConfig.fontSize,
    fontWeight: 'var(--font-weight-normal, 400)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-secondary, #6C757D)',
  };

  return (
    <div
      style={containerStyle}
      className={className || undefined}
      data-testid="tracker-container"
    >
      {(label || showPercentage) && (
        <div style={headerStyle} data-testid="tracker-header">
          {label && (
            <span style={labelStyle} data-testid="tracker-label">
              {label}
            </span>
          )}
          {showPercentage && (
            <span
              style={percentageStyle}
              aria-hidden="true"
              data-testid="tracker-percentage"
            >
              {formattedPercentage}
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={accessibleLabel}
        style={trackStyle}
        data-testid="tracker-track"
      >
        <div
          style={fillStyle}
          data-testid="tracker-fill"
        />
      </div>

      {showValues && (
        <div style={valuesContainerStyle} data-testid="tracker-values">
          <span style={currentValueStyle} data-testid="tracker-current">
            {formattedCurrent}
          </span>
          <span style={targetValueStyle} data-testid="tracker-target">
            Target: {formattedTarget}
          </span>
        </div>
      )}

      <div style={getVisuallyHiddenStyle()} data-testid="tracker-sr-summary">
        <p>{accessibleLabel}</p>
      </div>
    </div>
  );
};

Tracker.propTypes = {
  current: PropTypes.number.isRequired,
  target: PropTypes.number.isRequired,
  label: PropTypes.string,
  unit: PropTypes.string,
  color: PropTypes.string,
  ariaLabel: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  showValues: PropTypes.bool,
  showPercentage: PropTypes.bool,
  animated: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object,
};

Tracker.defaultProps = {
  label: undefined,
  unit: undefined,
  color: 'canon',
  ariaLabel: undefined,
  size: 'md',
  showValues: true,
  showPercentage: true,
  animated: false,
  className: undefined,
  style: undefined,
};

export default Tracker;