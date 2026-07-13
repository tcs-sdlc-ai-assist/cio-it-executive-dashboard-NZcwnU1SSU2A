'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectTotalGoals,
  selectAvgProgress,
  selectStatusSummary,
  selectByPillar,
  selectGoals,
  selectMidTermLoading,
  selectMidTermError,
  fetchMidTermPlanData,
} from '../../store/slices/transformationSlice';
import SectionHeader from '../ui/SectionHeader';
import MetricCard from '../ui/MetricCard';
import ProgressBar from '../ui/ProgressBar';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import LayoutGrid, { GridItem } from '../layout/LayoutGrid';
import Card from '../ui/Card';
import RAGIndicator from '../ui/RAGIndicator';
import { formatPercentage } from '../../utils/formatters';
import { determineProgressStatus } from '../../utils/calculations';

/**
 * MidTermPlanProgressWidget component renders the Mid-Term Plan Progress section.
 * Displays strategic IT goals with target milestones, progress percentage (ProgressBar),
 * and benefits realized for each strategic pillar.
 * Shows summary metrics including total goals, average progress, and status breakdown.
 * Reads data from the Redux transformation slice.
 * Handles loading and error states with LoadingSpinner and ErrorMessage components.
 *
 * @returns {React.ReactElement} MidTermPlanProgressWidget element
 */
const MidTermPlanProgressWidget = () => {
  const dispatch = useDispatch();
  const totalGoals = useSelector(selectTotalGoals);
  const avgProgress = useSelector(selectAvgProgress);
  const statusSummary = useSelector(selectStatusSummary);
  const byPillar = useSelector(selectByPillar);
  const goals = useSelector(selectGoals);
  const loading = useSelector(selectMidTermLoading);
  const error = useSelector(selectMidTermError);

  const handleRetry = () => {
    dispatch(fetchMidTermPlanData());
  };

  if (loading) {
    return (
      <section
        id="transformation"
        aria-label="Mid-Term Plan Progress"
        data-testid="mid-term-plan-progress-widget"
      >
        <SectionHeader
          title="Mid-Term Plan Progress"
          subtitle="Strategic IT goals, milestones, and benefits realization"
          icon="🔄"
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
          }}
        >
          <LoadingSpinner size="lg" label="Loading mid-term plan data..." />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        id="transformation"
        aria-label="Mid-Term Plan Progress"
        data-testid="mid-term-plan-progress-widget"
      >
        <SectionHeader
          title="Mid-Term Plan Progress"
          subtitle="Strategic IT goals, milestones, and benefits realization"
          icon="🔄"
        />
        <ErrorMessage
          message={typeof error === 'string' ? error : 'Failed to load mid-term plan data. Please try again.'}
          onRetry={handleRetry}
          ariaLabel="Mid-term plan data error"
        />
      </section>
    );
  }

  const safeGoals = Array.isArray(goals) ? goals : [];
  const safeByPillar = Array.isArray(byPillar) ? byPillar : [];
  const safeStatusSummary = statusSummary || { 'On Track': 0, 'At Risk': 0, 'Behind': 0 };

  const overallProgressStatus = determineProgressStatus(avgProgress);
  const overallRagStatus = overallProgressStatus === 'On Track'
    ? 'Green'
    : overallProgressStatus === 'At Risk'
      ? 'Amber'
      : 'Red';

  const getProgressColor = (progressPct) => {
    if (progressPct >= 75) return 'green';
    if (progressPct >= 50) return 'amber';
    return 'red';
  };

  const getProgressRagStatus = (progressPct) => {
    if (progressPct >= 75) return 'Green';
    if (progressPct >= 50) return 'Amber';
    return 'Red';
  };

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

  const goalCardBodyStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-sm, 12px)',
  };

  const goalHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'var(--spacing-xs, 8px)',
  };

  const goalTitleStyle = {
    fontSize: 'var(--font-size-sm, 0.875rem)',
    fontWeight: 'var(--font-weight-semibold, 600)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-primary, #212529)',
    margin: 0,
    flex: 1,
    minWidth: 0,
  };

  const goalDetailRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 'var(--font-size-xs, 0.75rem)',
    color: 'var(--color-text-secondary, #6C757D)',
  };

  const goalDetailLabelStyle = {
    fontWeight: 'var(--font-weight-medium, 500)',
    color: 'var(--color-text-secondary, #6C757D)',
  };

  const goalDetailValueStyle = {
    fontWeight: 'var(--font-weight-semibold, 600)',
    color: 'var(--color-text-primary, #212529)',
  };

  const benefitsStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-normal, 400)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-muted, #ADB5BD)',
    margin: 0,
    fontStyle: 'italic',
  };

  const pillarCardStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-xs, 8px)',
  };

  const pillarNameStyle = {
    fontSize: 'var(--font-size-sm, 0.875rem)',
    fontWeight: 'var(--font-weight-semibold, 600)',
    color: 'var(--color-text-primary, #212529)',
    margin: 0,
  };

  const pillarDetailStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    color: 'var(--color-text-secondary, #6C757D)',
    margin: 0,
  };

  return (
    <section
      id="transformation"
      aria-label="Mid-Term Plan Progress"
      data-testid="mid-term-plan-progress-widget"
    >
      <SectionHeader
        title="Mid-Term Plan Progress"
        subtitle="Strategic IT goals, milestones, and benefits realization"
        icon="🔄"
      />

      {totalGoals > 0 && (
        <div
          style={summaryContainerStyle}
          data-testid="midterm-summary"
          role="region"
          aria-label="Mid-term plan summary"
        >
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total Goals</p>
            <p style={summaryValueStyle}>{totalGoals}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Avg Progress</p>
            <p style={summaryValueStyle}>{formatPercentage(avgProgress)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>On Track</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {safeStatusSummary['On Track'] || 0}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>At Risk</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-warning-amber, #FFC107)' }}>
              {safeStatusSummary['At Risk'] || 0}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Behind</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-danger-red, #DC3545)' }}>
              {safeStatusSummary['Behind'] || 0}
            </p>
          </div>
        </div>
      )}

      <LayoutGrid columns={12} gap="md" ariaLabel="Mid-term plan metrics grid">
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Strategic Goals"
            value={totalGoals}
            description="Number of strategic IT goals in the mid-term plan"
            ariaLabel={`Total Strategic Goals: ${totalGoals}`}
          />
        </GridItem>
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Average Progress"
            value={avgProgress}
            unit="%"
            status={overallRagStatus}
            trend={avgProgress >= 60 ? 'improving' : avgProgress >= 40 ? 'stable' : 'declining'}
            description="Average progress across all strategic goals"
            ariaLabel={`Average Progress: ${formatPercentage(avgProgress)}`}
          />
        </GridItem>
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="On Track Goals"
            value={safeStatusSummary['On Track'] || 0}
            trend={(safeStatusSummary['On Track'] || 0) > 0 ? 'improving' : 'stable'}
            description="Goals with progress at 75% or above"
            ariaLabel={`On Track Goals: ${safeStatusSummary['On Track'] || 0}`}
          />
        </GridItem>
      </LayoutGrid>

      {safeByPillar.length > 0 && (
        <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
          <Card
            title="Progress by Strategic Pillar"
            ariaLabel="Progress by strategic pillar"
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--spacing-md, 16px)',
              }}
              data-testid="pillar-progress-list"
            >
              {safeByPillar.map((pillar) => (
                <div
                  key={pillar.pillar}
                  style={pillarCardStyle}
                  data-testid={`pillar-${pillar.pillar.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={pillarNameStyle}>{pillar.pillar}</p>
                    <span style={pillarDetailStyle}>
                      {pillar.goal_count} goal{pillar.goal_count !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <ProgressBar
                    value={pillar.avg_progress}
                    label={`${pillar.pillar} progress`}
                    color={getProgressColor(pillar.avg_progress)}
                    showLabel={true}
                    size="md"
                    animated={false}
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        {safeGoals.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: 'var(--spacing-xl, 32px)',
              color: 'var(--color-text-muted, #ADB5BD)',
              fontStyle: 'italic',
              fontSize: 'var(--font-size-sm, 0.875rem)',
            }}
            data-testid="midterm-goals-empty"
          >
            No strategic goals available.
          </div>
        ) : (
          <LayoutGrid columns={12} gap="md" ariaLabel="Strategic goals grid">
            {safeGoals.map((goal) => {
              const ragStatus = getProgressRagStatus(goal.progress_pct);

              return (
                <GridItem
                  key={goal.id}
                  colSpan={6}
                  tabletColSpan={6}
                  mobileColSpan={12}
                >
                  <Card
                    title={goal.pillar}
                    status={ragStatus}
                    ariaLabel={`${goal.pillar}: ${goal.goal}, Progress: ${formatPercentage(goal.progress_pct)}, Status: ${goal.progress_status}`}
                  >
                    <div style={goalCardBodyStyle}>
                      <div style={goalHeaderStyle}>
                        <p style={goalTitleStyle}>{goal.goal}</p>
                        <RAGIndicator
                          status={ragStatus}
                          label={goal.progress_status}
                          size="sm"
                        />
                      </div>

                      <ProgressBar
                        value={goal.progress_pct}
                        label={`${goal.pillar} goal progress`}
                        color={getProgressColor(goal.progress_pct)}
                        showLabel={true}
                        size="md"
                        animated={false}
                      />

                      <div style={goalDetailRowStyle}>
                        <span style={goalDetailLabelStyle}>Target Milestone</span>
                        <span style={goalDetailValueStyle}>{goal.target_milestone}</span>
                      </div>

                      <div style={goalDetailRowStyle}>
                        <span style={goalDetailLabelStyle}>Progress</span>
                        <span style={goalDetailValueStyle}>{formatPercentage(goal.progress_pct)}</span>
                      </div>

                      <div style={goalDetailRowStyle}>
                        <span style={goalDetailLabelStyle}>Remaining</span>
                        <span style={goalDetailValueStyle}>{formatPercentage(goal.remaining_pct)}</span>
                      </div>

                      {goal.benefits_realized && (
                        <div style={{ marginTop: 'var(--spacing-xxs, 4px)' }}>
                          <span
                            style={{
                              fontSize: 'var(--font-size-xs, 0.75rem)',
                              fontWeight: 'var(--font-weight-medium, 500)',
                              color: 'var(--color-text-secondary, #6C757D)',
                              display: 'block',
                              marginBottom: '2px',
                            }}
                          >
                            Benefits Realized
                          </span>
                          <p style={benefitsStyle}>
                            {goal.benefits_realized}
                          </p>
                        </div>
                      )}
                    </div>
                  </Card>
                </GridItem>
              );
            })}
          </LayoutGrid>
        )}
      </div>
    </section>
  );
};

export default MidTermPlanProgressWidget;