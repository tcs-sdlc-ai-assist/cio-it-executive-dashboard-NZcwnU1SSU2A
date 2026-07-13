'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import {
  selectScorecardMetrics,
  selectScorecardTotalMetrics,
  selectScorecardOnTargetCount,
  selectScorecardOffTargetCount,
  selectScorecardRagSummary,
  selectScorecardTrendSummary,
  selectScorecardLoading,
  selectScorecardError,
} from '../../store/slices/scorecardSlice';
import SectionHeader from '../ui/SectionHeader';
import MetricCard from '../ui/MetricCard';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import LayoutGrid, { GridItem } from '../layout/LayoutGrid';
import { useDispatch } from 'react-redux';
import { fetchScorecardData } from '../../store/slices/scorecardSlice';

/**
 * ExecutiveScorecardWidget component renders the Executive CIO Scorecard section.
 * Displays six key metrics in a responsive grid of MetricCards, each with RAG status
 * indicator, trend direction, target value, and variance information.
 * Reads data from the Redux scorecard slice.
 * Handles loading and error states with LoadingSpinner and ErrorMessage components.
 *
 * @returns {React.ReactElement} ExecutiveScorecardWidget element
 */
const ExecutiveScorecardWidget = () => {
  const dispatch = useDispatch();
  const metrics = useSelector(selectScorecardMetrics);
  const totalMetrics = useSelector(selectScorecardTotalMetrics);
  const onTargetCount = useSelector(selectScorecardOnTargetCount);
  const offTargetCount = useSelector(selectScorecardOffTargetCount);
  const ragSummary = useSelector(selectScorecardRagSummary);
  const trendSummary = useSelector(selectScorecardTrendSummary);
  const loading = useSelector(selectScorecardLoading);
  const error = useSelector(selectScorecardError);

  const handleRetry = () => {
    dispatch(fetchScorecardData());
  };

  if (loading) {
    return (
      <section
        id="scorecard"
        aria-label="Executive CIO Scorecard"
        data-testid="executive-scorecard-widget"
      >
        <SectionHeader
          title="Executive CIO Scorecard"
          subtitle="Key performance indicators across IT operations"
          icon="📊"
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
          }}
        >
          <LoadingSpinner size="lg" label="Loading scorecard data..." />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        id="scorecard"
        aria-label="Executive CIO Scorecard"
        data-testid="executive-scorecard-widget"
      >
        <SectionHeader
          title="Executive CIO Scorecard"
          subtitle="Key performance indicators across IT operations"
          icon="📊"
        />
        <ErrorMessage
          message={typeof error === 'string' ? error : 'Failed to load scorecard data. Please try again.'}
          onRetry={handleRetry}
          ariaLabel="Scorecard data error"
        />
      </section>
    );
  }

  const safeMetrics = Array.isArray(metrics) ? metrics : [];

  const summaryContainerStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--spacing-md, 16px)',
    marginBottom: 'var(--spacing-md, 16px)',
  };

  const summaryItemStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'var(--spacing-xxs, 4px)',
    padding: 'var(--spacing-xs, 8px) var(--spacing-md, 16px)',
    backgroundColor: 'var(--color-white, #FFFFFF)',
    border: '1px solid var(--color-border, #DEE2E6)',
    borderRadius: 'var(--radius-base, 4px)',
    minWidth: '80px',
  };

  const summaryLabelStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-medium, 500)',
    color: 'var(--color-text-secondary, #6C757D)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    margin: 0,
  };

  const summaryValueStyle = {
    fontSize: 'var(--font-size-lg, 1.25rem)',
    fontWeight: 'var(--font-weight-bold, 700)',
    color: 'var(--color-text-primary, #212529)',
    margin: 0,
  };

  return (
    <section
      id="scorecard"
      aria-label="Executive CIO Scorecard"
      data-testid="executive-scorecard-widget"
    >
      <SectionHeader
        title="Executive CIO Scorecard"
        subtitle="Key performance indicators across IT operations"
        icon="📊"
      />

      {totalMetrics > 0 && (
        <div
          style={summaryContainerStyle}
          data-testid="scorecard-summary"
          role="region"
          aria-label="Scorecard summary"
        >
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total</p>
            <p style={summaryValueStyle}>{totalMetrics}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>On Target</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {onTargetCount}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Off Target</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-danger-red, #DC3545)' }}>
              {offTargetCount}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Green</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {ragSummary.Green || 0}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Amber</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-warning-amber, #FFC107)' }}>
              {ragSummary.Amber || 0}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Red</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-danger-red, #DC3545)' }}>
              {ragSummary.Red || 0}
            </p>
          </div>
        </div>
      )}

      {safeMetrics.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: 'var(--spacing-xl, 32px)',
            color: 'var(--color-text-muted, #ADB5BD)',
            fontStyle: 'italic',
            fontSize: 'var(--font-size-sm, 0.875rem)',
          }}
          data-testid="scorecard-empty"
        >
          No scorecard metrics available.
        </div>
      ) : (
        <LayoutGrid columns={12} gap="md" ariaLabel="Scorecard metrics grid">
          {safeMetrics.map((metric) => {
            const unit = resolveMetricUnit(metric.metric_name);

            return (
              <GridItem
                key={metric.id}
                colSpan={4}
                tabletColSpan={6}
                mobileColSpan={12}
              >
                <MetricCard
                  label={metric.metric_name}
                  value={metric.value}
                  unit={unit}
                  target={metric.target}
                  trend={metric.trend}
                  status={metric.rag_status}
                  variance={metric.variance}
                  variancePct={metric.variance_pct}
                  description={metric.description}
                  ariaLabel={`${metric.metric_name}: ${metric.value}, Target: ${metric.target}, Status: ${metric.rag_status}, Trend: ${metric.trend}`}
                />
              </GridItem>
            );
          })}
        </LayoutGrid>
      )}
    </section>
  );
};

/**
 * Resolves the display unit for a metric based on its name.
 *
 * @param {string} metricName - The metric name
 * @returns {string|undefined} The unit string or undefined
 */
const resolveMetricUnit = (metricName) => {
  if (!metricName || typeof metricName !== 'string') {
    return undefined;
  }

  const lower = metricName.toLowerCase();

  if (lower.includes('uptime') || lower.includes('delivery') || lower.includes('spend vs budget') || lower.includes('utilization')) {
    return '%';
  }

  if (lower.includes('resolution time')) {
    return 'h';
  }

  if (lower.includes('satisfaction')) {
    return '/5';
  }

  if (lower.includes('score')) {
    return '/100';
  }

  return undefined;
};

export default ExecutiveScorecardWidget;