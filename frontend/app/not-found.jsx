'use client';

import React from 'react';
import { COLORS } from '../src/constants/tokens';

/**
 * Next.js 404 not-found page component.
 * Displays a branded 404 message with navigation back to the dashboard.
 * Styled per Canon India guidelines with consistent header skeleton.
 *
 * @returns {React.ReactElement} 404 not found page element
 */
export default function NotFound() {
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: COLORS.background,
    gap: 'var(--spacing-md, 16px)',
    padding: 'var(--spacing-lg, 24px)',
    boxSizing: 'border-box',
  };

  const headerSkeletonStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    height: '64px',
    backgroundColor: COLORS.white,
    borderBottom: `1px solid ${COLORS.border}`,
    display: 'flex',
    alignItems: 'center',
    padding: '0 var(--spacing-lg, 24px)',
    gap: 'var(--spacing-sm, 12px)',
    zIndex: 200,
    boxSizing: 'border-box',
  };

  const logoSkeletonStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    backgroundColor: COLORS.canonRed,
    borderRadius: 'var(--radius-base, 4px)',
    flexShrink: 0,
  };

  const logoTextStyle = {
    color: COLORS.white,
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 1,
    letterSpacing: '0.05em',
    userSelect: 'none',
  };

  const titleSkeletonStyle = {
    fontSize: 'var(--font-size-lg, 1.25rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: COLORS.textPrimary,
    margin: 0,
  };

  const contentContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    gap: 'var(--spacing-lg, 24px)',
    marginTop: '64px',
    width: '100%',
    maxWidth: '560px',
  };

  const errorCodeStyle = {
    fontSize: 'var(--font-size-4xl, 2.5rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: COLORS.canonRed,
    margin: 0,
    textAlign: 'center',
  };

  const headingStyle = {
    fontSize: 'var(--font-size-2xl, 1.75rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: COLORS.textPrimary,
    margin: 0,
    textAlign: 'center',
  };

  const subtitleStyle = {
    fontSize: 'var(--font-size-sm, 0.875rem)',
    color: COLORS.textSecondary,
    margin: 0,
    fontWeight: 'var(--font-weight-medium, 500)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    textAlign: 'center',
  };

  const linkStyle = {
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
    borderRadius: 'var(--radius-base, 4px)',
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'background-color var(--transition-fast, 150ms ease-in-out)',
    userSelect: 'none',
  };

  const iconContainerStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '64px',
    height: '64px',
    borderRadius: 'var(--radius-full, 9999px)',
    backgroundColor: 'rgba(196, 22, 28, 0.1)',
    color: COLORS.canonRed,
    fontSize: 'var(--font-size-3xl, 2rem)',
    lineHeight: 1,
    flexShrink: 0,
  };

  return (
    <div style={containerStyle} data-testid="page-not-found">
      <div style={headerSkeletonStyle} aria-hidden="true">
        <div style={logoSkeletonStyle}>
          <span style={logoTextStyle}>CI</span>
        </div>
        <h1 style={titleSkeletonStyle}>
          {process.env.NEXT_PUBLIC_APP_TITLE || 'CIO IT Executive Dashboard'}
        </h1>
      </div>

      <div style={contentContainerStyle}>
        <div style={iconContainerStyle} aria-hidden="true">
          🔍
        </div>

        <p style={errorCodeStyle}>404</p>

        <h2 style={headingStyle}>Page Not Found</h2>

        <p style={subtitleStyle}>
          The page you are looking for does not exist or has been moved.
          Please return to the dashboard to continue.
        </p>

        <a
          href="/"
          style={linkStyle}
          data-testid="not-found-home-link"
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
          ← Back to Dashboard
        </a>
      </div>
    </div>
  );
}