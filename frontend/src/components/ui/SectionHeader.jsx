'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { COLORS } from '../../constants/tokens';

/**
 * SectionHeader component renders a section heading with optional subtitle
 * and decorative icon. Used as the title bar for dashboard widget sections.
 * Styled per Canon India typography guidelines.
 *
 * @param {object} props
 * @param {string} props.title - Primary heading text rendered as h2
 * @param {string} [props.subtitle] - Optional subtitle text rendered below the heading
 * @param {React.ReactNode} [props.icon] - Optional decorative icon element rendered before the title
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} SectionHeader element
 */
const SectionHeader = ({
  title,
  subtitle,
  icon,
  className,
  style,
}) => {
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-xxs, 4px)',
    marginBottom: 'var(--spacing-md, 16px)',
    ...style,
  };

  const titleRowStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-xs, 8px)',
  };

  const iconStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    fontSize: 'var(--font-size-xl, 1.5rem)',
    lineHeight: 1,
    color: COLORS.canonRed,
  };

  const titleStyle = {
    fontSize: 'var(--font-size-xl, 1.5rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: 'var(--color-text-primary, #212529)',
    margin: 0,
  };

  const subtitleStyle = {
    fontSize: 'var(--font-size-sm, 0.875rem)',
    fontWeight: 'var(--font-weight-normal, 400)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-secondary, #6C757D)',
    margin: 0,
  };

  return (
    <div
      style={containerStyle}
      className={className || undefined}
      data-testid="section-header-container"
    >
      <div style={titleRowStyle} data-testid="section-header-title-row">
        {icon && (
          <span
            style={iconStyle}
            aria-hidden="true"
            data-testid="section-header-icon"
          >
            {icon}
          </span>
        )}
        <h2 style={titleStyle} data-testid="section-header-title">
          {title}
        </h2>
      </div>
      {subtitle && (
        <p style={subtitleStyle} data-testid="section-header-subtitle">
          {subtitle}
        </p>
      )}
    </div>
  );
};

SectionHeader.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  icon: PropTypes.node,
  className: PropTypes.string,
  style: PropTypes.object,
};

SectionHeader.defaultProps = {
  subtitle: undefined,
  icon: undefined,
  className: undefined,
  style: undefined,
};

export default SectionHeader;