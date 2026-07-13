'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { RAG_COLORS, RAG_BACKGROUND_COLORS, RAG_LABELS } from '../../constants/tokens';
import { RAG_STATUS } from '../../constants/enums';
import { getScreenReaderRagStatus } from '../../utils/accessibility';

const SIZES = {
  sm: {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    padding: '2px 6px',
    iconSize: '0.7rem',
    gap: '4px',
    borderRadius: 'var(--radius-sm, 2px)',
  },
  md: {
    fontSize: 'var(--font-size-sm, 0.875rem)',
    padding: '4px 10px',
    iconSize: '0.85rem',
    gap: '6px',
    borderRadius: 'var(--radius-base, 4px)',
  },
  lg: {
    fontSize: 'var(--font-size-base, 1rem)',
    padding: '6px 14px',
    iconSize: '1rem',
    gap: '8px',
    borderRadius: 'var(--radius-md, 6px)',
  },
};

const STATUS_ICONS = {
  [RAG_STATUS.GREEN]: '✓',
  [RAG_STATUS.AMBER]: '⚠',
  [RAG_STATUS.RED]: '✕',
  Green: '✓',
  Amber: '⚠',
  Red: '✕',
  green: '✓',
  amber: '⚠',
  red: '✕',
};

const normalizeStatus = (status) => {
  if (!status || typeof status !== 'string') {
    return RAG_STATUS.RED;
  }
  const lower = status.toLowerCase();
  if (lower === 'green') return RAG_STATUS.GREEN;
  if (lower === 'amber') return RAG_STATUS.AMBER;
  if (lower === 'red') return RAG_STATUS.RED;
  return RAG_STATUS.RED;
};

/**
 * RAGIndicator component renders a colored badge with icon and text label
 * for Red/Amber/Green status display.
 *
 * Does not rely on color alone — includes icon (✓/⚠/✕) and text for accessibility.
 *
 * @param {object} props
 * @param {string} props.status - RAG status ('Green', 'Amber', 'Red', or lowercase variants)
 * @param {string} [props.label] - Optional custom label text (defaults to RAG label)
 * @param {'sm'|'md'|'lg'} [props.size='md'] - Size variant
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} RAG status indicator badge
 */
const RAGIndicator = ({ status, label, size = 'md', className, style }) => {
  const normalizedStatus = normalizeStatus(status);
  const sizeConfig = SIZES[size] || SIZES.md;

  const color = RAG_COLORS[normalizedStatus] || RAG_COLORS.Red;
  const backgroundColor = RAG_BACKGROUND_COLORS[normalizedStatus] || RAG_BACKGROUND_COLORS.Red;
  const defaultLabel = RAG_LABELS[normalizedStatus] || 'Critical';
  const displayLabel = label || defaultLabel;
  const icon = STATUS_ICONS[normalizedStatus] || '✕';
  const srText = getScreenReaderRagStatus(normalizedStatus);

  const badgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: sizeConfig.gap,
    padding: sizeConfig.padding,
    fontSize: sizeConfig.fontSize,
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: color,
    backgroundColor: backgroundColor,
    border: `1px solid ${color}`,
    borderRadius: sizeConfig.borderRadius,
    whiteSpace: 'nowrap',
    userSelect: 'none',
    transition: 'var(--transition-fast, 150ms ease-in-out)',
    ...style,
  };

  const iconStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: sizeConfig.iconSize,
    lineHeight: 1,
    flexShrink: 0,
  };

  const labelStyle = {
    lineHeight: 1,
  };

  return (
    <span
      role="status"
      aria-label={srText}
      title={`${displayLabel} (${normalizedStatus})`}
      style={badgeStyle}
      className={className || undefined}
      data-rag-status={normalizedStatus.toLowerCase()}
    >
      <span style={iconStyle} aria-hidden="true">
        {icon}
      </span>
      <span style={labelStyle}>
        {displayLabel}
      </span>
    </span>
  );
};

RAGIndicator.propTypes = {
  status: PropTypes.string.isRequired,
  label: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
  style: PropTypes.object,
};

RAGIndicator.defaultProps = {
  label: undefined,
  size: 'md',
  className: undefined,
  style: undefined,
};

export default RAGIndicator;