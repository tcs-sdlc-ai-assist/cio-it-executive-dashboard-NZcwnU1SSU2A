'use client';

import React from 'react';
import PropTypes from 'prop-types';
import { COLORS, SHADOWS, BORDER_RADIUS } from '../../constants/tokens';
import { RAG_STATUS } from '../../constants/enums';
import RAGIndicator from './RAGIndicator';
import { formatCurrency, formatPercentage, formatNumber } from '../../utils/formatters';
import { getScreenReaderRagStatus, getScreenReaderTrend } from '../../utils/accessibility';

const TREND_ICONS = {
  improving: '↑',
  stable: '→',
  declining: '↓',
  increasing: '↑',
  decreasing: '↓',
};

const TREND_COLORS = {
  improving: COLORS.successGreen,
  stable: COLORS.textSecondary,
  declining: COLORS.dangerRed,
  increasing: COLORS.successGreen,
  decreasing: COLORS.dangerRed,
};

const TREND_LABELS = {
  improving: 'Improving',
  stable: 'Stable',
  declining: 'Declining',
  increasing: 'Increasing',
  decreasing: 'Decreasing',
};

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

const normalizeTrend = (trend) => {
  if (!trend || typeof trend !== 'string') {
    return null;
  }
  const lower = trend.toLowerCase();
  if (TREND_ICONS[lower]) {
    return lower;
  }
  return null;
};

const formatMetricValue = (value, unit) => {
  if (value === null || value === undefined || isNaN(value)) {
    return '—';
  }

  if (unit === 'currency' || unit === '$') {
    return formatCurrency(value);
  }
  if (unit === 'percentage' || unit === '%') {
    return formatPercentage(value);
  }
  if (unit) {
    return `${formatNumber(value, { decimals: 1 })}${unit}`;
  }
  return formatNumber(value, { decimals: 1 });
};

/**
 * MetricCard component renders a specialized card for displaying a single KPI metric.
 * Shows the metric value, label, optional trend indicator (up/down/flat),
 * optional RAG status badge, optional target value, and optional variance.
 * Used within the scorecard and financial overview widgets.
 *
 * @param {object} props
 * @param {string} props.label - Metric label/name displayed as the card title
 * @param {number} props.value - The primary metric value
 * @param {string} [props.unit] - Unit for formatting ('currency', '$', 'percentage', '%', or custom suffix)
 * @param {number} [props.target] - Optional target value to display
 * @param {string} [props.trend] - Trend direction ('improving', 'stable', 'declining', 'increasing', 'decreasing')
 * @param {string} [props.status] - RAG status ('Green', 'Amber', 'Red') for status indicator and top border accent
 * @param {number} [props.variance] - Optional variance value to display
 * @param {number} [props.variancePct] - Optional variance percentage to display
 * @param {string} [props.description] - Optional description text displayed below the metric
 * @param {string} [props.ariaLabel] - Accessible label for the card region
 * @param {string} [props.className] - Optional additional CSS class name
 * @param {object} [props.style] - Optional additional inline styles
 * @returns {React.ReactElement} MetricCard element
 */
const MetricCard = ({
  label,
  value,
  unit,
  target,
  trend,
  status,
  variance,
  variancePct,
  description,
  ariaLabel,
  className,
  style,
}) => {
  const hasStatus = status && typeof status === 'string';
  const statusBorderColor = resolveStatusBorderColor(status);
  const normalizedTrend = normalizeTrend(trend);

  const formattedValue = formatMetricValue(value, unit);
  const formattedTarget = target !== null && target !== undefined && !isNaN(target)
    ? formatMetricValue(target, unit)
    : null;

  const trendIcon = normalizedTrend ? TREND_ICONS[normalizedTrend] : null;
  const trendColor = normalizedTrend ? TREND_COLORS[normalizedTrend] : COLORS.textSecondary;
  const trendLabel = normalizedTrend ? TREND_LABELS[normalizedTrend] : null;

  const srRagText = hasStatus ? getScreenReaderRagStatus(status) : '';
  const srTrendText = normalizedTrend ? getScreenReaderTrend(normalizedTrend) : '';
  const accessibleLabel = ariaLabel || `${label || 'Metric'}: ${formattedValue}${formattedTarget ? `, Target: ${formattedTarget}` : ''}${srRagText ? `. ${srRagText}` : ''}${srTrendText ? `. ${srTrendText}` : ''}`;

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

  const bodyStyle = {
    padding: 'var(--spacing-md, 16px)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-xs, 8px)',
  };

  const headerRowStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'var(--spacing-xs, 8px)',
  };

  const labelStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-medium, 500)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-secondary, #6C757D)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    margin: 0,
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  };

  const valueRowStyle = {
    display: 'flex',
    alignItems: 'baseline',
    gap: 'var(--spacing-xs, 8px)',
  };

  const valueStyle = {
    fontSize: 'var(--font-size-2xl, 1.75rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: 'var(--color-text-primary, #212529)',
    margin: 0,
  };

  const trendContainerStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '2px',
    flexShrink: 0,
  };

  const trendIconStyle = {
    fontSize: 'var(--font-size-base, 1rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    lineHeight: 1,
    color: trendColor,
  };

  const trendLabelStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-medium, 500)',
    lineHeight: 1,
    color: trendColor,
  };

  const targetStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-normal, 400)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-muted, #ADB5BD)',
    margin: 0,
  };

  const varianceContainerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--spacing-xs, 8px)',
    flexWrap: 'wrap',
  };

  const varianceStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    margin: 0,
  };

  const descriptionStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-normal, 400)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-muted, #ADB5BD)',
    margin: 0,
  };

  const hasVariance = (variance !== null && variance !== undefined && !isNaN(variance)) ||
    (variancePct !== null && variancePct !== undefined && !isNaN(variancePct));

  const getVarianceColor = () => {
    if (variance !== null && variance !== undefined && !isNaN(variance)) {
      if (variance > 0) return COLORS.successGreen;
      if (variance < 0) return COLORS.dangerRed;
      return COLORS.textSecondary;
    }
    if (variancePct !== null && variancePct !== undefined && !isNaN(variancePct)) {
      if (variancePct > 0) return COLORS.successGreen;
      if (variancePct < 0) return COLORS.dangerRed;
      return COLORS.textSecondary;
    }
    return COLORS.textSecondary;
  };

  const varianceColor = getVarianceColor();

  const formatVarianceDisplay = () => {
    const parts = [];
    if (variance !== null && variance !== undefined && !isNaN(variance)) {
      const sign = variance > 0 ? '+' : '';
      parts.push(`${sign}${formatMetricValue(variance, unit)}`);
    }
    if (variancePct !== null && variancePct !== undefined && !isNaN(variancePct)) {
      const sign = variancePct > 0 ? '+' : '';
      parts.push(`(${sign}${variancePct.toFixed(1)}%)`);
    }
    return parts.join(' ');
  };

  return (
    <div
      role="region"
      aria-label={accessibleLabel}
      style={cardStyle}
      className={className || undefined}
      data-testid="metric-card-container"
    >
      <div style={bodyStyle} data-testid="metric-card-body">
        <div style={headerRowStyle} data-testid="metric-card-header">
          {label && (
            <p style={labelStyle} data-testid="metric-card-label">
              {label}
            </p>
          )}
          {hasStatus && (
            <RAGIndicator
              status={status}
              size="sm"
            />
          )}
        </div>

        <div style={valueRowStyle} data-testid="metric-card-value-row">
          <p style={valueStyle} data-testid="metric-card-value">
            {formattedValue}
          </p>
          {normalizedTrend && (
            <span
              style={trendContainerStyle}
              aria-hidden="true"
              data-testid="metric-card-trend"
            >
              <span style={trendIconStyle}>
                {trendIcon}
              </span>
              <span style={trendLabelStyle}>
                {trendLabel}
              </span>
            </span>
          )}
        </div>

        {formattedTarget && (
          <p style={targetStyle} data-testid="metric-card-target">
            Target: {formattedTarget}
          </p>
        )}

        {hasVariance && (
          <div style={varianceContainerStyle} data-testid="metric-card-variance">
            <p style={{ ...varianceStyle, color: varianceColor }}>
              {formatVarianceDisplay()}
            </p>
          </div>
        )}

        {description && (
          <p style={descriptionStyle} data-testid="metric-card-description">
            {description}
          </p>
        )}
      </div>
    </div>
  );
};

MetricCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  unit: PropTypes.string,
  target: PropTypes.number,
  trend: PropTypes.string,
  status: PropTypes.string,
  variance: PropTypes.number,
  variancePct: PropTypes.number,
  description: PropTypes.string,
  ariaLabel: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
};

MetricCard.defaultProps = {
  unit: undefined,
  target: undefined,
  trend: undefined,
  status: undefined,
  variance: undefined,
  variancePct: undefined,
  description: undefined,
  ariaLabel: undefined,
  className: undefined,
  style: undefined,
};

export default MetricCard;