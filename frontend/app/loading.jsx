'use client';

import React from 'react';
import LoadingSpinner from '../src/components/ui/LoadingSpinner';
import { COLORS } from '../src/constants/tokens';

/**
 * Next.js loading UI component displayed while the main page is loading.
 * Shows a centered spinner with Canon India brand colors matching the
 * dashboard layout structure.
 *
 * @returns {React.ReactElement} Loading state element
 */
export default function Loading() {
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: COLORS.background,
    gap: 'var(--spacing-md, 16px)',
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
    width: '36px',
    height: '36px',
    backgroundColor: COLORS.canonRed,
    borderRadius: 'var(--radius-base, 4px)',
    flexShrink: 0,
  };

  const titleSkeletonStyle = {
    width: '260px',
    height: '20px',
    backgroundColor: COLORS.greyLight,
    borderRadius: 'var(--radius-base, 4px)',
  };

  const contentContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    gap: 'var(--spacing-md, 16px)',
    marginTop: '64px',
  };

  const subtitleStyle = {
    fontSize: 'var(--font-size-sm, 0.875rem)',
    color: COLORS.textMuted,
    margin: 0,
    fontWeight: 'var(--font-weight-medium, 500)',
    lineHeight: 'var(--line-height-normal, 1.5)',
  };

  const skeletonRowStyle = {
    display: 'flex',
    gap: 'var(--spacing-md, 16px)',
    width: '100%',
    maxWidth: '900px',
    padding: '0 var(--spacing-lg, 24px)',
    boxSizing: 'border-box',
  };

  const skeletonCardStyle = {
    flex: 1,
    height: '100px',
    backgroundColor: COLORS.white,
    border: `1px solid ${COLORS.borderLight}`,
    borderRadius: 'var(--radius-lg, 8px)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  };

  return (
    <div style={containerStyle} data-testid="page-loading">
      <div style={headerSkeletonStyle} aria-hidden="true">
        <div style={logoSkeletonStyle} />
        <div style={titleSkeletonStyle} />
      </div>

      <div style={contentContainerStyle}>
        <LoadingSpinner size="lg" label="Loading dashboard..." />
        <p style={subtitleStyle}>
          Preparing your executive dashboard...
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--spacing-md, 16px)',
            width: '100%',
            maxWidth: '900px',
            padding: '0 var(--spacing-lg, 24px)',
            boxSizing: 'border-box',
            marginTop: 'var(--spacing-lg, 24px)',
            opacity: 0.4,
          }}
          aria-hidden="true"
        >
          <div style={skeletonRowStyle}>
            <div style={skeletonCardStyle} />
            <div style={skeletonCardStyle} />
            <div style={skeletonCardStyle} />
          </div>
          <div style={skeletonRowStyle}>
            <div style={{ ...skeletonCardStyle, height: '160px', flex: 2 }} />
            <div style={{ ...skeletonCardStyle, height: '160px', flex: 1 }} />
          </div>
        </div>
      </div>
    </div>
  );
}