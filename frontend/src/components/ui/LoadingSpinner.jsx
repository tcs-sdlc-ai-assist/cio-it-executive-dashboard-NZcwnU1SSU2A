'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { COLORS } from '../../constants/tokens';

const SIZES = {
  sm: {
    width: '16px',
    height: '16px',
    borderWidth: '2px',
    fontSize: 'var(--font-size-xs, 0.75rem)',
    gap: '6px',
  },
  md: {
    width: '32px',
    height: '32px',
    borderWidth: '3px',
    fontSize: 'var(--font-size-sm, 0.875rem)',
    gap: '8px',
  },
  lg: {
    width: '48px',
    height: '48px',
    borderWidth: '4px',
    fontSize: 'var(--font-size-base, 1rem)',
    gap: '12px',
  },
};

const KEYFRAMES_ID = 'loading-spinner-keyframes';

const ensureKeyframes = () => {
  if (typeof document === 'undefined') {
    return;
  }

  if (document.getElementById(KEYFRAMES_ID)) {
    return;
  }

  const styleElement = document.createElement('style');
  styleElement.id = KEYFRAMES_ID;
  styleElement.textContent = `
    @keyframes loadingSpinnerRotate {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleElement);
};

/**
 * LoadingSpinner component renders a circular spinning indicator with Canon India brand colors.
 * Includes ARIA role='status' and aria-label for accessibility.
 * Used as loading state indicator for async data fetching.
 *
 * @param {object} props
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Size variant
 * @param {string} [props.label='Loading'] - Accessible label describing the loading state
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} LoadingSpinner element
 */
const LoadingSpinner = ({ size = 'md', label = 'Loading', className, style }) => {
  React.useEffect(() => {
    ensureKeyframes();
  }, []);

  const sizeConfig = SIZES[size] || SIZES.md;

  const containerStyle = {
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: sizeConfig.gap,
    ...style,
  };

  const spinnerStyle = {
    width: sizeConfig.width,
    height: sizeConfig.height,
    border: `${sizeConfig.borderWidth} solid ${COLORS.greyLight}`,
    borderTop: `${sizeConfig.borderWidth} solid ${COLORS.canonRed}`,
    borderRadius: '50%',
    animation: 'loadingSpinnerRotate 0.8s linear infinite',
    boxSizing: 'border-box',
    flexShrink: 0,
  };

  const labelStyle = {
    fontSize: sizeConfig.fontSize,
    fontWeight: 'var(--font-weight-medium, 500)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-secondary, #6C757D)',
    margin: 0,
  };

  const accessibleLabel = label || 'Loading';

  return (
    <div
      role="status"
      aria-label={accessibleLabel}
      style={containerStyle}
      className={className || undefined}
      data-testid="loading-spinner-container"
    >
      <div
        style={spinnerStyle}
        aria-hidden="true"
        data-testid="loading-spinner"
      />
      {label && (
        <span
          style={labelStyle}
          data-testid="loading-spinner-label"
        >
          {label}
        </span>
      )}
    </div>
  );
};

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  label: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
};

LoadingSpinner.defaultProps = {
  size: 'md',
  label: 'Loading',
  className: undefined,
  style: undefined,
};

export default LoadingSpinner;