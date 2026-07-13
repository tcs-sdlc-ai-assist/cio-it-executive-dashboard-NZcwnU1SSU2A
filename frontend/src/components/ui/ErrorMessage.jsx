'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { COLORS, BORDER_RADIUS, SHADOWS } from '../../constants/tokens';

/**
 * ErrorMessage component renders an error state display with an error icon,
 * message text, and an optional retry button. Used within dashboard widgets
 * to display API fetch errors. Styled per Canon India guidelines.
 *
 * @param {object} props
 * @param {string} [props.message='An error occurred. Please try again.'] - Error message text to display
 * @param {function} [props.onRetry] - Optional callback invoked when the retry button is clicked
 * @param {string} [props.ariaLabel] - Accessible label for the error region
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} ErrorMessage element
 */
const ErrorMessage = ({
  message = 'An error occurred. Please try again.',
  onRetry,
  ariaLabel,
  className,
  style,
}) => {
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--spacing-sm, 12px)',
    padding: 'var(--spacing-lg, 24px)',
    backgroundColor: 'rgba(220, 53, 69, 0.05)',
    border: `1px solid ${COLORS.dangerRed}`,
    borderRadius: BORDER_RADIUS.lg,
    width: '100%',
    textAlign: 'center',
    ...style,
  };

  const iconStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    color: COLORS.dangerRed,
    fontSize: 'var(--font-size-xl, 1.5rem)',
    lineHeight: 1,
    flexShrink: 0,
  };

  const messageStyle = {
    fontSize: 'var(--font-size-sm, 0.875rem)',
    fontWeight: 'var(--font-weight-medium, 500)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: COLORS.dangerRed,
    margin: 0,
    maxWidth: '400px',
    wordBreak: 'break-word',
  };

  const buttonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--spacing-xxs, 4px)',
    padding: 'var(--spacing-xs, 8px) var(--spacing-md, 16px)',
    fontSize: 'var(--font-size-sm, 0.875rem)',
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: COLORS.white,
    backgroundColor: COLORS.canonRed,
    border: 'none',
    borderRadius: BORDER_RADIUS.base,
    cursor: 'pointer',
    transition: 'var(--transition-fast, 150ms ease-in-out)',
    userSelect: 'none',
  };

  const accessibleLabel = ariaLabel || 'Error message';

  const handleRetryClick = () => {
    if (onRetry && typeof onRetry === 'function') {
      onRetry();
    }
  };

  const handleRetryKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleRetryClick();
    }
  };

  return (
    <div
      role="alert"
      aria-label={accessibleLabel}
      style={containerStyle}
      className={className || undefined}
      data-testid="error-message-container"
    >
      <span
        style={iconStyle}
        aria-hidden="true"
        data-testid="error-message-icon"
      >
        ✕
      </span>
      <p
        style={messageStyle}
        data-testid="error-message-text"
      >
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          style={buttonStyle}
          onClick={handleRetryClick}
          onKeyDown={handleRetryKeyDown}
          aria-label="Retry loading data"
          data-testid="error-message-retry-button"
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#A01217';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = COLORS.canonRed;
          }}
          onFocus={(e) => {
            e.currentTarget.style.outline = `2px solid ${COLORS.link}`;
            e.currentTarget.style.outlineOffset = '2px';
          }}
          onBlur={(e) => {
            e.currentTarget.style.outline = 'none';
            e.currentTarget.style.outlineOffset = '0';
          }}
        >
          ↻ Retry
        </button>
      )}
    </div>
  );
};

ErrorMessage.propTypes = {
  message: PropTypes.string,
  onRetry: PropTypes.func,
  ariaLabel: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
};

ErrorMessage.defaultProps = {
  message: 'An error occurred. Please try again.',
  onRetry: undefined,
  ariaLabel: undefined,
  className: undefined,
  style: undefined,
};

export default ErrorMessage;