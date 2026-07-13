'use client';

import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import Header from './Header';
import Sidebar from './Sidebar';
import { COLORS, BREAKPOINTS, SPACING, GRID } from '../../constants/tokens';
import useMediaQuery from '../../hooks/useMediaQuery';

/**
 * DashboardLayout component composes the Header, Sidebar, and content area
 * into the main dashboard layout. Manages sidebar open/close state for
 * mobile/tablet viewports. Applies a 12-column grid with the sidebar
 * taking 2 columns on desktop and content taking 10 columns.
 * Includes main landmark and skip navigation target.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Main content to render in the content area
 * @param {string} [props.title] - Dashboard title passed to the Header component
 * @param {string} [props.activeSection] - Currently active navigation section ID
 * @param {function} [props.onNavigate] - Callback invoked when a sidebar nav item is clicked
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} DashboardLayout element
 */
const DashboardLayout = ({
  children,
  title,
  activeSection,
  onNavigate,
  className,
  style,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isDesktop } = useMediaQuery();

  const handleMobileMenuToggle = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const handleSidebarClose = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const handleNavigate = useCallback((sectionId) => {
    if (onNavigate && typeof onNavigate === 'function') {
      onNavigate(sectionId);
    }
    setIsMobileMenuOpen(false);
  }, [onNavigate]);

  const layoutContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: COLORS.background,
    ...style,
  };

  const bodyStyle = {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  };

  const sidebarWrapperStyle = {
    flexShrink: 0,
    height: 'calc(100vh - 64px)',
    position: 'sticky',
    top: '64px',
  };

  const mainContentStyle = {
    flex: 1,
    minWidth: 0,
    overflowY: 'auto',
    padding: SPACING.lg,
    maxWidth: GRID.maxWidth,
    width: '100%',
    boxSizing: 'border-box',
  };

  return (
    <>
      <style>{`
        @media (max-width: ${BREAKPOINTS.tablet - 1}px) {
          [data-testid="dashboard-sidebar-wrapper"] {
            display: none !important;
          }
          [data-testid="dashboard-main-content"] {
            padding: ${SPACING.md} !important;
          }
        }
        @media (max-width: ${BREAKPOINTS.mobile - 1}px) {
          [data-testid="dashboard-main-content"] {
            padding: ${SPACING.sm} !important;
          }
        }
      `}</style>
      <div
        style={layoutContainerStyle}
        className={className || undefined}
        data-testid="dashboard-layout"
      >
        <Header
          title={title}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuToggle={handleMobileMenuToggle}
          mainContentId="main-content"
        />

        <div style={bodyStyle} data-testid="dashboard-body">
          {isDesktop && (
            <div
              style={sidebarWrapperStyle}
              data-testid="dashboard-sidebar-wrapper"
            >
              <Sidebar
                activeSection={activeSection}
                onNavigate={handleNavigate}
              />
            </div>
          )}

          {!isDesktop && (
            <Sidebar
              isOpen={isMobileMenuOpen}
              onClose={handleSidebarClose}
              activeSection={activeSection}
              onNavigate={handleNavigate}
            />
          )}

          <main
            id="main-content"
            role="main"
            aria-label="Dashboard content"
            style={mainContentStyle}
            data-testid="dashboard-main-content"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
};

DashboardLayout.propTypes = {
  children: PropTypes.node.isRequired,
  title: PropTypes.string,
  activeSection: PropTypes.string,
  onNavigate: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object,
};

DashboardLayout.defaultProps = {
  title: undefined,
  activeSection: undefined,
  onNavigate: undefined,
  className: undefined,
  style: undefined,
};

export default DashboardLayout;