'use client';

import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import { COLORS, SHADOWS, BREAKPOINTS, Z_INDEX } from '../../constants/tokens';

/**
 * Header component renders the dashboard header with Canon India branding.
 * Displays the dashboard title, Canon logo placeholder, and a responsive
 * hamburger menu toggle for mobile navigation.
 * Includes a skip-to-content link for keyboard accessibility.
 *
 * @param {object} props
 * @param {string} [props.title] - Dashboard title text (defaults to env variable or 'CIO IT Executive Dashboard')
 * @param {boolean} [props.isMobileMenuOpen=false] - Whether the mobile menu is currently open
 * @param {function} [props.onMobileMenuToggle] - Callback invoked when the hamburger menu button is clicked
 * @param {string} [props.mainContentId='main-content'] - The ID of the main content element for skip link
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} Header element
 */
const Header = ({
  title,
  isMobileMenuOpen = false,
  onMobileMenuToggle,
  mainContentId = 'main-content',
  className,
  style,
}) => {
  const [menuOpen, setMenuOpen] = useState(isMobileMenuOpen);

  const resolvedTitle = title || process.env.NEXT_PUBLIC_APP_TITLE || 'CIO IT Executive Dashboard';

  const isControlled = typeof onMobileMenuToggle === 'function';
  const isOpen = isControlled ? isMobileMenuOpen : menuOpen;

  const handleMenuToggle = useCallback(() => {
    if (isControlled) {
      onMobileMenuToggle();
    } else {
      setMenuOpen((prev) => !prev);
    }
  }, [isControlled, onMobileMenuToggle]);

  const handleMenuKeyDown = useCallback((event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleMenuToggle();
    }
  }, [handleMenuToggle]);

  const skipLinkStyle = {
    position: 'absolute',
    top: '-100%',
    left: '0',
    padding: 'var(--spacing-xs, 8px) var(--spacing-md, 16px)',
    backgroundColor: COLORS.canonRed,
    color: COLORS.white,
    fontSize: 'var(--font-size-sm, 0.875rem)',
    fontWeight: 'var(--font-weight-semibold, 600)',
    textDecoration: 'none',
    zIndex: Z_INDEX.toast + 1,
    borderRadius: '0 0 var(--radius-base, 4px) 0',
    transition: 'top var(--transition-fast, 150ms ease-in-out)',
  };

  const skipLinkFocusStyle = {
    top: '0',
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: '64px',
    padding: '0 var(--spacing-lg, 24px)',
    backgroundColor: COLORS.white,
    borderBottom: `1px solid ${COLORS.border}`,
    boxShadow: SHADOWS.sm,
    position: 'sticky',
    top: 0,
    zIndex: Z_INDEX.sticky,
    boxSizing: 'border-box',
    ...style,
  };

  const leftSectionStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-sm, 12px)',
    minWidth: 0,
  };

  const logoContainerStyle = {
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

  const titleStyle = {
    fontSize: 'var(--font-size-lg, 1.25rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: 'var(--color-text-primary, #212529)',
    margin: 0,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    minWidth: 0,
  };

  const rightSectionStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-xs, 8px)',
    flexShrink: 0,
  };

  const hamburgerButtonStyle = {
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
    padding: 0,
    backgroundColor: 'transparent',
    border: `1px solid ${COLORS.border}`,
    borderRadius: 'var(--radius-base, 4px)',
    cursor: 'pointer',
    transition: 'background-color var(--transition-fast, 150ms ease-in-out)',
    flexShrink: 0,
  };

  const hamburgerLineStyle = {
    display: 'block',
    width: '18px',
    height: '2px',
    backgroundColor: COLORS.textPrimary,
    borderRadius: '1px',
    transition: 'transform var(--transition-fast, 150ms ease-in-out), opacity var(--transition-fast, 150ms ease-in-out)',
  };

  const hamburgerContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
  };

  return (
    <>
      <style>{`
        [data-testid="header-skip-link"]:focus {
          top: 0 !important;
        }
        @media (max-width: ${BREAKPOINTS.mobile - 1}px) {
          [data-testid="header-hamburger"] {
            display: flex !important;
          }
          [data-testid="header-title"] {
            font-size: var(--font-size-base, 1rem) !important;
          }
        }
        @media (min-width: ${BREAKPOINTS.mobile}px) and (max-width: ${BREAKPOINTS.tablet - 1}px) {
          [data-testid="header-hamburger"] {
            display: flex !important;
          }
        }
      `}</style>
      <header
        role="banner"
        style={headerStyle}
        className={className || undefined}
        data-testid="header-container"
      >
        <a
          href={`#${mainContentId}`}
          style={skipLinkStyle}
          data-testid="header-skip-link"
          onFocus={(e) => {
            Object.assign(e.currentTarget.style, skipLinkFocusStyle);
          }}
          onBlur={(e) => {
            e.currentTarget.style.top = '-100%';
          }}
        >
          Skip to main content
        </a>

        <div style={leftSectionStyle} data-testid="header-left">
          <div
            style={logoContainerStyle}
            aria-hidden="true"
            data-testid="header-logo"
          >
            <span style={logoTextStyle}>CI</span>
          </div>
          <h1 style={titleStyle} data-testid="header-title">
            {resolvedTitle}
          </h1>
        </div>

        <div style={rightSectionStyle} data-testid="header-right">
          <button
            type="button"
            style={hamburgerButtonStyle}
            onClick={handleMenuToggle}
            onKeyDown={handleMenuKeyDown}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            data-testid="header-hamburger"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = COLORS.backgroundAlt;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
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
            <span style={hamburgerContainerStyle} aria-hidden="true">
              <span
                style={{
                  ...hamburgerLineStyle,
                  transform: isOpen ? 'rotate(45deg) translate(4px, 4px)' : 'none',
                }}
              />
              <span
                style={{
                  ...hamburgerLineStyle,
                  opacity: isOpen ? 0 : 1,
                }}
              />
              <span
                style={{
                  ...hamburgerLineStyle,
                  transform: isOpen ? 'rotate(-45deg) translate(4px, -4px)' : 'none',
                }}
              />
            </span>
          </button>
        </div>
      </header>
    </>
  );
};

Header.propTypes = {
  title: PropTypes.string,
  isMobileMenuOpen: PropTypes.bool,
  onMobileMenuToggle: PropTypes.func,
  mainContentId: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
};

Header.defaultProps = {
  title: undefined,
  isMobileMenuOpen: false,
  onMobileMenuToggle: undefined,
  mainContentId: 'main-content',
  className: undefined,
  style: undefined,
};

export default Header;