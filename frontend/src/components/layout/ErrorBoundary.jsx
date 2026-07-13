'use client';

import React from 'react';
import PropTypes from 'prop-types';
import ErrorMessage from '../ui/ErrorMessage';
import { COLORS, BORDER_RADIUS, SHADOWS } from '../../constants/tokens';

/**
 * ErrorBoundary component catches rendering errors in child components
 * and displays a user-friendly fallback UI with error message and retry button.
 * Logs errors to console. Prevents entire dashboard from crashing due to
 * a single widget error.
 *
 * Must be a class component because React error boundaries require
 * getDerivedStateFromError and componentDidCatch lifecycle methods.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Child components to wrap
 * @param {string} [props.fallbackMessage] - Custom error message to display
 * @param {string} [props.sectionName] - Name of the dashboard section for logging
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
    this.handleRetry = this.handleRetry.bind(this);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    const sectionName = this.props.sectionName || 'Unknown Section';
    console.error(`[ErrorBoundary] Error in ${sectionName}:`, error);
    console.error(`[ErrorBoundary] Component stack:`, errorInfo.componentStack);

    this.setState({
      errorInfo,
    });
  }

  handleRetry() {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  }

  render() {
    if (this.state.hasError) {
      const {
        fallbackMessage,
        sectionName,
        className,
        style,
      } = this.props;

      const defaultMessage = sectionName
        ? `Something went wrong in the ${sectionName} section. Please try again.`
        : 'Something went wrong. Please try again.';

      const message = fallbackMessage || defaultMessage;

      const containerStyle = {
        width: '100%',
        padding: 'var(--spacing-md, 16px)',
        boxSizing: 'border-box',
        ...style,
      };

      return (
        <div
          style={containerStyle}
          className={className || undefined}
          data-testid="error-boundary-container"
        >
          <ErrorMessage
            message={message}
            onRetry={this.handleRetry}
            ariaLabel={`Error in ${sectionName || 'dashboard section'}`}
          />
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
  fallbackMessage: PropTypes.string,
  sectionName: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
};

ErrorBoundary.defaultProps = {
  fallbackMessage: undefined,
  sectionName: undefined,
  className: undefined,
  style: undefined,
};

export default ErrorBoundary;