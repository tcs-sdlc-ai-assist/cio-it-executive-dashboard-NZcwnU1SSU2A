'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { COLORS, SHADOWS, BORDER_RADIUS } from '../../constants/tokens';
import { RAG_STATUS } from '../../constants/enums';
import RAGIndicator from './RAGIndicator';

const STATUS_BORDER_COLORS = {
  [RAG_STATUS.GREEN]: COLORS.successGreen,
  Green: COLORS.successGreen,
  green: COLORS.successGreen,
  [RAG_STATUS.AMBER]: COLORS.warningAmber,
  Amber: COLORS.warningAmber,
  amber: COLORS.warningAmber,
  [RAG_STATUS.RED]: COLORS.dangerRed,
  Red: COLORS.dangerRed,
  red: COLORS.dangerRed,
};

const resolveStatusBorderColor = (status) => {
  if (!status || typeof status !== 'string') {
    return COLORS.border;
  }
  return STATUS_BORDER_COLORS[status] || COLORS.border;
};

/**
 * Card component renders a bordered container with optional header, status indicator,
 * and body content. Used for transformation program status cards and metric summaries.
 *
 * @param {object} props
 * @param {string} [props.title] - Card header title text
 * @param {React.ReactNode} props.children - Card body content
 * @param {string} [props.status] - RAG status ('Green', 'Amber', 'Red') for status indicator and top border accent
 * @param {React.ReactNode} [props.headerAction] - Optional action element rendered in the header (e.g., button, link)
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {string} [props.ariaLabel] - Accessible label for the card region
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} Card element
 */
const Card = ({
  title,
  children,
  status,
  headerAction,
  className,
  ariaLabel,
  style,
}) => {
  const hasStatus = status && typeof status === 'string';
  const statusBorderColor = resolveStatusBorderColor(status);
  const hasHeader = title || headerAction || hasStatus;

  const cardStyle = {
    backgroundColor: 'var(--color-white, #FFFFFF)',
    border: `1px solid ${COLORS.border}`,
    borderRadius: BORDER_RADIUS.lg,
    boxShadow: SHADOWS.card,
    overflow: 'hidden',
    transition: 'box-shadow var(--transition-fast, 150ms ease-in-out)',
    width: '100%',
    ...(hasStatus ? { borderTop: `3px solid ${statusBorderColor}` } : {}),
    ...style,
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'var(--spacing-sm, 12px)',
    padding: 'var(--spacing-md, 16px)',
    borderBottom: `1px solid ${COLORS.borderLight}`,
  };

  const titleStyle = {
    fontSize: 'var(--font-size-base, 1rem)',
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: 'var(--color-text-primary, #212529)',
    margin: 0,
    flex: 1,
    minWidth: 0,
  };

  const headerRightStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-xs, 8px)',
    flexShrink: 0,
  };

  const bodyStyle = {
    padding: 'var(--spacing-md, 16px)',
  };

  const accessibleLabel = ariaLabel || (title ? `${title} card` : 'Card');

  return (
    <div
      role="region"
      aria-label={accessibleLabel}
      style={cardStyle}
      className={className || undefined}
      data-testid="card-container"
    >
      {hasHeader && (
        <div style={headerStyle} data-testid="card-header">
          {title && (
            <h3 style={titleStyle} data-testid="card-title">
              {title}
            </h3>
          )}
          <div style={headerRightStyle}>
            {hasStatus && (
              <RAGIndicator
                status={status}
                size="sm"
              />
            )}
            {headerAction && (
              <div data-testid="card-header-action">
                {headerAction}
              </div>
            )}
          </div>
        </div>
      )}
      <div style={bodyStyle} data-testid="card-body">
        {children}
      </div>
    </div>
  );
};

Card.propTypes = {
  title: PropTypes.string,
  children: PropTypes.node.isRequired,
  status: PropTypes.string,
  headerAction: PropTypes.node,
  className: PropTypes.string,
  ariaLabel: PropTypes.string,
  style: PropTypes.object,
};

Card.defaultProps = {
  title: undefined,
  status: undefined,
  headerAction: undefined,
  className: undefined,
  ariaLabel: undefined,
  style: undefined,
};

export default Card;