'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { COLORS, SHADOWS, BREAKPOINTS, Z_INDEX, BORDER_RADIUS, TRANSITIONS } from '../../constants/tokens';

const NAV_ITEMS = [
  { id: 'scorecard', label: 'Scorecard', icon: '📊' },
  { id: 'financials', label: 'Financials', icon: '💰' },
  { id: 'licenses', label: 'License Spend', icon: '📄' },
  { id: 'vendors', label: 'Vendors', icon: '🏢' },
  { id: 'suppliers', label: 'Suppliers', icon: '📦' },
  { id: 'transformation', label: 'Transformation', icon: '🔄' },
  { id: 'manpower', label: 'Manpower', icon: '👥' },
];

/**
 * Sidebar component renders the dashboard navigation sidebar.
 * Displays navigation links to each dashboard section.
 * Persistent on desktop viewports, slide-out drawer on mobile/tablet.
 * Uses smooth scroll to section anchors.
 *
 * @param {object} props
 * @param {boolean} [props.isOpen=false] - Whether the sidebar drawer is open (mobile/tablet)
 * @param {function} [props.onClose] - Callback invoked when the sidebar should close (mobile/tablet)
 * @param {string} [props.activeSection] - The currently active section ID
 * @param {function} [props.onNavigate] - Callback invoked when a nav item is clicked, receives section ID
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} Sidebar element
 */
const Sidebar = ({
  isOpen = false,
  onClose,
  activeSection,
  onNavigate,
  className,
  style,
}) => {
  const [currentActive, setCurrentActive] = useState(activeSection || '');
  const sidebarRef = useRef(null);

  useEffect(() => {
    if (activeSection !== undefined && activeSection !== null) {
      setCurrentActive(activeSection);
    }
  }, [activeSection]);

  const handleNavClick = useCallback((sectionId) => {
    setCurrentActive(sectionId);

    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (onNavigate && typeof onNavigate === 'function') {
      onNavigate(sectionId);
    }

    if (onClose && typeof onClose === 'function') {
      onClose();
    }
  }, [onNavigate, onClose]);

  const handleNavKeyDown = useCallback((event, sectionId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleNavClick(sectionId);
    }
  }, [handleNavClick]);

  const handleOverlayClick = useCallback(() => {
    if (onClose && typeof onClose === 'function') {
      onClose();
    }
  }, [onClose]);

  const handleOverlayKeyDown = useCallback((event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOverlayClick();
    }
    if (event.key === 'Escape') {
      handleOverlayClick();
    }
  }, [handleOverlayClick]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  const sidebarStyle = {
    display: 'flex',
    flexDirection: 'column',
    width: '240px',
    height: '100%',
    backgroundColor: COLORS.white,
    borderRight: `1px solid ${COLORS.border}`,
    boxShadow: SHADOWS.sm,
    boxSizing: 'border-box',
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    zIndex: Z_INDEX.sticky,
    ...style,
  };

  const mobileDrawerStyle = {
    ...sidebarStyle,
    position: 'fixed',
    top: '64px',
    left: 0,
    bottom: 0,
    transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
    transition: `transform ${TRANSITIONS.base}`,
    zIndex: Z_INDEX.overlay + 1,
    boxShadow: isOpen ? SHADOWS.lg : SHADOWS.sm,
  };

  const overlayStyle = {
    position: 'fixed',
    top: '64px',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.overlay,
    zIndex: Z_INDEX.overlay,
    opacity: isOpen ? 1 : 0,
    pointerEvents: isOpen ? 'auto' : 'none',
    transition: `opacity ${TRANSITIONS.base}`,
  };

  const navStyle = {
    display: 'flex',
    flexDirection: 'column',
    padding: 'var(--spacing-sm, 12px) 0',
    gap: '2px',
    flex: 1,
  };

  const brandBarStyle = {
    display: 'flex',
    alignItems: 'center',
    padding: 'var(--spacing-md, 16px)',
    borderBottom: `1px solid ${COLORS.borderLight}`,
  };

  const brandTextStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    margin: 0,
  };

  const getNavItemStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-xs, 8px)',
    padding: 'var(--spacing-xs, 8px) var(--spacing-md, 16px)',
    margin: '0 var(--spacing-xs, 8px)',
    fontSize: 'var(--font-size-sm, 0.875rem)',
    fontWeight: isActive ? 'var(--font-weight-semibold, 600)' : 'var(--font-weight-normal, 400)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: isActive ? COLORS.canonRed : COLORS.textPrimary,
    backgroundColor: isActive ? 'rgba(196, 22, 28, 0.06)' : 'transparent',
    borderRadius: BORDER_RADIUS.base,
    cursor: 'pointer',
    border: 'none',
    textAlign: 'left',
    width: `calc(100% - var(--spacing-md, 16px))`,
    textDecoration: 'none',
    transition: `background-color ${TRANSITIONS.fast}, color ${TRANSITIONS.fast}`,
    borderLeft: isActive ? `3px solid ${COLORS.canonRed}` : '3px solid transparent',
    userSelect: 'none',
    outline: 'none',
    boxSizing: 'border-box',
  });

  const navItemIconStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
    fontSize: '14px',
    lineHeight: 1,
    flexShrink: 0,
  };

  const navItemLabelStyle = {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  };

  const renderNavItems = () => (
    NAV_ITEMS.map((item) => {
      const isActive = currentActive === item.id;
      return (
        <a
          key={item.id}
          href={`#${item.id}`}
          role="link"
          aria-current={isActive ? 'true' : undefined}
          style={getNavItemStyle(isActive)}
          onClick={(e) => {
            e.preventDefault();
            handleNavClick(item.id);
          }}
          onKeyDown={(e) => handleNavKeyDown(e, item.id)}
          onMouseEnter={(e) => {
            if (!isActive) {
              e.currentTarget.style.backgroundColor = COLORS.backgroundAlt;
            }
          }}
          onMouseLeave={(e) => {
            if (!isActive) {
              e.currentTarget.style.backgroundColor = 'transparent';
            }
          }}
          onFocus={(e) => {
            e.currentTarget.style.outline = `2px solid ${COLORS.link}`;
            e.currentTarget.style.outlineOffset = '-2px';
          }}
          onBlur={(e) => {
            e.currentTarget.style.outline = 'none';
            e.currentTarget.style.outlineOffset = '0';
          }}
          data-testid={`sidebar-nav-${item.id}`}
        >
          <span style={navItemIconStyle} aria-hidden="true">
            {item.icon}
          </span>
          <span style={navItemLabelStyle}>
            {item.label}
          </span>
        </a>
      );
    })
  );

  const sidebarContent = (
    <>
      <div style={brandBarStyle} data-testid="sidebar-brand">
        <p style={brandTextStyle}>Dashboard Navigation</p>
      </div>
      <nav
        role="navigation"
        aria-label="Dashboard sections"
        style={navStyle}
        data-testid="sidebar-nav"
      >
        {renderNavItems()}
      </nav>
    </>
  );

  return (
    <>
      <style>{`
        @media (max-width: ${BREAKPOINTS.tablet - 1}px) {
          [data-testid="sidebar-desktop"] {
            display: none !important;
          }
        }
        @media (min-width: ${BREAKPOINTS.tablet}px) {
          [data-testid="sidebar-mobile-overlay"] {
            display: none !important;
          }
          [data-testid="sidebar-mobile-drawer"] {
            display: none !important;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-testid="sidebar-mobile-drawer"] {
            transition: none !important;
          }
          [data-testid="sidebar-mobile-overlay"] {
            transition: none !important;
          }
        }
      `}</style>

      {/* Desktop sidebar */}
      <aside
        style={sidebarStyle}
        className={className || undefined}
        data-testid="sidebar-desktop"
        aria-label="Dashboard sidebar navigation"
      >
        {sidebarContent}
      </aside>

      {/* Mobile/Tablet overlay */}
      <div
        style={overlayStyle}
        onClick={handleOverlayClick}
        onKeyDown={handleOverlayKeyDown}
        role="button"
        tabIndex={isOpen ? 0 : -1}
        aria-label="Close navigation menu"
        data-testid="sidebar-mobile-overlay"
      />

      {/* Mobile/Tablet drawer */}
      <aside
        ref={sidebarRef}
        style={mobileDrawerStyle}
        className={className || undefined}
        data-testid="sidebar-mobile-drawer"
        aria-label="Dashboard sidebar navigation"
        aria-hidden={!isOpen}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

Sidebar.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  activeSection: PropTypes.string,
  onNavigate: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object,
};

Sidebar.defaultProps = {
  isOpen: false,
  onClose: undefined,
  activeSection: undefined,
  onNavigate: undefined,
  className: undefined,
  style: undefined,
};

export default Sidebar;