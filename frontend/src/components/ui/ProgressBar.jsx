'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { COLORS } from '../../constants/tokens';
import { RAG_STATUS } from '../../constants/enums';
import { clampValue } from '../../utils/formatters';

const SIZES = {
  sm: {
    height: '8px',
    fontSize: 'var(--font-size-xs, 0.75rem)',
    borderRadius: 'var(--radius-sm, 2px)',
    gap: '6px',
  },
  md: {
    height: '12px',
    fontSize: 'var(--font-size-sm, 0.875rem)',
    borderRadius: 'var(--radius-base, 4px)',
    gap: '8px',
  },
  lg: {
    height: '18px',
    fontSize: 'var(--font-size-base, 1rem)',
    borderRadius: 'var(--radius-md, 6px)',
    gap: '10px',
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

/**
 * ProgressBar component renders a horizontal progress bar with optional
 * percentage label. Fully accessible with ARIA progressbar role.
 *
 * @param {object} props
 * @param {number} props.value - Progress value (0-100)
 * @param {string} [props.label] - Accessible label describing the progress bar
 * @param {string} [props.color='canon'] - Bar color (RAG status, named color, or CSS color value)
 * @param {boolean} [props.showLabel=true] - Whether to display the percentage text
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Size variant
 * @param {boolean} [props.animated=false] - Whether to animate the bar fill
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} Progress bar element
 */
const ProgressBar = ({
  value,
  label,
  color = 'canon',
  showLabel = true,
  size = 'md',
  animated = false,
  className,
  style,
}) => {
  const clampedValue = clampValue(
    value !== null && value !== undefined && !isNaN(value) ? value : 0,
    0,
    100
  );
  const roundedValue = Math.round(clampedValue * 100) / 100;
  const sizeConfig = SIZES[size] || SIZES.md;
  const resolvedColor = resolveColor(color);

  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: sizeConfig.gap,
    width: '100%',
    ...style,
  };

  const trackStyle = {
    flex: 1,
    height: sizeConfig.height,
    backgroundColor: 'var(--color-grey-light, #E0E0E0)',
    borderRadius: sizeConfig.borderRadius,
    overflow: 'hidden',
    position: 'relative',
  };

  const fillStyle = {
    height: '100%',
    width: `${roundedValue}%`,
    backgroundColor: resolvedColor,
    borderRadius: sizeConfig.borderRadius,
    transition: animated ? 'width 600ms ease-in-out' : 'none',
    minWidth: roundedValue > 0 ? '2px' : '0',
  };

  const labelStyle = {
    fontSize: sizeConfig.fontSize,
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: 'var(--color-text-primary, #212529)',
    whiteSpace: 'nowrap',
    minWidth: '3.5em',
    textAlign: 'right',
    flexShrink: 0,
  };

  const accessibleLabel = label || 'Progress';
  const percentageText = `${roundedValue}%`;

  return (
    <div
      style={containerStyle}
      className={className || undefined}
      data-testid="progress-bar-container"
    >
      <div
        role="progressbar"
        aria-valuenow={roundedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${accessibleLabel}: ${percentageText}`}
        style={trackStyle}
        data-testid="progress-bar-track"
      >
        <div
          style={fillStyle}
          data-testid="progress-bar-fill"
        />
      </div>
      {showLabel && (
        <span
          style={labelStyle}
          aria-hidden="true"
          data-testid="progress-bar-label"
        >
          {percentageText}
        </span>
      )}
    </div>
  );
};

ProgressBar.propTypes = {
  value: PropTypes.number.isRequired,
  label: PropTypes.string,
  color: PropTypes.string,
  showLabel: PropTypes.bool,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  animated: PropTypes.bool,
  className: PropTypes.string,
  style: PropTypes.object,
};

ProgressBar.defaultProps = {
  label: undefined,
  color: 'canon',
  showLabel: true,
  size: 'md',
  animated: false,
  className: undefined,
  style: undefined,
};

export default ProgressBar;