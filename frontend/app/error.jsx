'use client';

import React from 'react';
import ErrorMessage from '../src/components/ui/ErrorMessage';
import { COLORS } from '../src/constants/tokens';

/**
 * Next.js error UI component displayed when an unhandled error occurs at the page level.
 * Shows a user-friendly error message with retry button, styled per Canon India guidelines.
 * Must be a Client Component ('use client') and accept { error, reset } props.
 *
 * @param {object} props
 * @param {Error} props.error - The error that was thrown
 * @param {function} props.reset - Function to attempt re-rendering the segment
 * @returns {React.ReactElement} Error state element
 */
export default function Error({ error, reset }) {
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
    color: COLORS.textMuted,
    margin: 0,
    fontWeight: 'var(--font-weight-medium, 500)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    textAlign: 'center',
  };

  const errorMessage = error && error.message
    ? `An unexpected error occurred: ${error.message}`
    : 'An unexpected error occurred. Please try again.';

  return (
    <div style={containerStyle} data-testid="page-error">
      <div style={headerSkeletonStyle} aria-hidden="true">
        <div style={logoSkeletonStyle}>
          <span style={logoTextStyle}>CI</span>
        </div>
        <h1 style={titleSkeletonStyle}>
          {process.env.NEXT_PUBLIC_APP_TITLE || 'CIO IT Executive Dashboard'}
        </h1>
      </div>

      <div style={contentContainerStyle}>
        <h2 style={headingStyle}>Something went wrong</h2>
        <p style={subtitleStyle}>
          We encountered an error while loading the dashboard. Please try again.
        </p>

        <ErrorMessage
          message={errorMessage}
          onRetry={reset}
          ariaLabel="Page error"
        />
      </div>
    </div>
  );
}