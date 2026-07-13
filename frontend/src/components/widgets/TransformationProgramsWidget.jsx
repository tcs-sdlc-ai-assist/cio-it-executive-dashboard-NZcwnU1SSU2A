'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectTotalBudget,
  selectTotalActualSpend,
  selectTotalRemainingBudget,
  selectOverallBurnRate,
  selectProgramCount,
  selectRagSummary,
  selectPrograms,
  selectProgramsLoading,
  selectProgramsError,
  selectBudgetTotalApprovedBudget,
  selectBudgetTotalActualSpend,
  selectBudgetTotalForecastToComplete,
  selectBudgetTotalVariance,
  selectBudgetBurnRate,
  selectBudgetOverBudgetCount,
  selectBudgetUnderBudgetCount,
  selectBudgetAvgBenefitRealization,
  selectBudgetPrograms,
  selectBudgetLoading,
  selectBudgetError,
  fetchTopProgramsData,
  fetchBudgetProgressData,
} from '../../store/slices/transformationSlice';
import SectionHeader from '../ui/SectionHeader';
import MetricCard from '../ui/MetricCard';
import ProgressBar from '../ui/ProgressBar';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import LayoutGrid, { GridItem } from '../layout/LayoutGrid';
import Card from '../ui/Card';
import RAGIndicator from '../ui/RAGIndicator';
import Tracker from '../ui/Tracker';
import Chart from '../ui/Chart';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

/**
 * TransformationProgramsWidget component renders the Top 3 Transformation Programs
 * and Transformation Progress Against Budget sections.
 * Displays program status cards with budget, actual spend, milestone progress,
 * benefits realized, and key risks. Shows budget burn-rate visualization and
 * benefits tracker below.
 * Reads data from the Redux transformation slice.
 * Handles loading and error states with LoadingSpinner and ErrorMessage components.
 *
 * @returns {React.ReactElement} TransformationProgramsWidget element
 */
const TransformationProgramsWidget = () => {
  const dispatch = useDispatch();

  // Top Programs selectors
  const totalBudget = useSelector(selectTotalBudget);
  const totalActualSpend = useSelector(selectTotalActualSpend);
  const totalRemainingBudget = useSelector(selectTotalRemainingBudget);
  const overallBurnRate = useSelector(selectOverallBurnRate);
  const programCount = useSelector(selectProgramCount);
  const ragSummary = useSelector(selectRagSummary);
  const programs = useSelector(selectPrograms);
  const programsLoading = useSelector(selectProgramsLoading);
  const programsError = useSelector(selectProgramsError);

  // Budget Progress selectors
  const budgetTotalApprovedBudget = useSelector(selectBudgetTotalApprovedBudget);
  const budgetTotalActualSpend = useSelector(selectBudgetTotalActualSpend);
  const budgetTotalForecastToComplete = useSelector(selectBudgetTotalForecastToComplete);
  const budgetTotalVariance = useSelector(selectBudgetTotalVariance);
  const budgetBurnRate = useSelector(selectBudgetBurnRate);
  const budgetOverBudgetCount = useSelector(selectBudgetOverBudgetCount);
  const budgetUnderBudgetCount = useSelector(selectBudgetUnderBudgetCount);
  const budgetAvgBenefitRealization = useSelector(selectBudgetAvgBenefitRealization);
  const budgetPrograms = useSelector(selectBudgetPrograms);
  const budgetLoading = useSelector(selectBudgetLoading);
  const budgetError = useSelector(selectBudgetError);

  const isLoading = programsLoading || budgetLoading;
  const firstError = programsError || budgetError;

  const handleRetry = () => {
    dispatch(fetchTopProgramsData(null));
    dispatch(fetchBudgetProgressData());
  };

  if (isLoading) {
    return (
      <section
        id="transformation-programs"
        aria-label="Transformation Programs & Budget Progress"
        data-testid="transformation-programs-widget"
      >
        <SectionHeader
          title="Transformation Programs & Budget Progress"
          subtitle="Top transformation programs, budget burn rate, and benefits realization"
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
          <LoadingSpinner size="lg" label="Loading transformation data..." />
        </div>
      </section>
    );
  }

  if (firstError) {
    return (
      <section
        id="transformation-programs"
        aria-label="Transformation Programs & Budget Progress"
        data-testid="transformation-programs-widget"
      >
        <SectionHeader
          title="Transformation Programs & Budget Progress"
          subtitle="Top transformation programs, budget burn rate, and benefits realization"
          icon="🔄"
        />
        <ErrorMessage
          message={typeof firstError === 'string' ? firstError : 'Failed to load transformation data. Please try again.'}
          onRetry={handleRetry}
          ariaLabel="Transformation data error"
        />
      </section>
    );
  }

  const safePrograms = Array.isArray(programs) ? programs : [];
  const safeBudgetPrograms = Array.isArray(budgetPrograms) ? budgetPrograms : [];

  const getBurnRateColor = (burnRate) => {
    if (burnRate <= 60) return 'green';
    if (burnRate <= 80) return 'amber';
    return 'red';
  };

  const getBurnRateRagStatus = (burnRate) => {
    if (burnRate <= 60) return 'Green';
    if (burnRate <= 80) return 'Amber';
    return 'Red';
  };

  const getMilestoneColor = (progress) => {
    if (progress >= 75) return 'green';
    if (progress >= 50) return 'amber';
    return 'red';
  };

  const varianceColor = budgetTotalVariance >= 0
    ? 'var(--color-success-green, #28A745)'
    : 'var(--color-danger-red, #DC3545)';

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

  const programCardBodyStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--spacing-sm, 12px)',
  };

  const programDetailRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 'var(--font-size-xs, 0.75rem)',
    color: 'var(--color-text-secondary, #6C757D)',
  };

  const programDetailLabelStyle = {
    fontWeight: 'var(--font-weight-medium, 500)',
    color: 'var(--color-text-secondary, #6C757D)',
  };

  const programDetailValueStyle = {
    fontWeight: 'var(--font-weight-semibold, 600)',
    color: 'var(--color-text-primary, #212529)',
  };

  const risksStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-normal, 400)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-muted, #ADB5BD)',
    margin: 0,
  };

  const benefitsStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-normal, 400)',
    lineHeight: 'var(--line-height-normal, 1.5)',
    color: 'var(--color-text-muted, #ADB5BD)',
    margin: 0,
    fontStyle: 'italic',
  };

  const sectionLabelStyle = {
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: 'var(--font-weight-medium, 500)',
    color: 'var(--color-text-secondary, #6C757D)',
    display: 'block',
    marginBottom: '2px',
  };

  // Build budget chart data for grouped bar
  const budgetChartData = safeBudgetPrograms.map((program) => ({
    label: program.program_name,
    approved_budget: program.approved_budget,
    actual_spend: program.actual_spend,
    forecast_to_complete: program.forecast_to_complete,
  }));

  // Build burn rate chart data
  const burnRateChartData = safeBudgetPrograms.map((program) => ({
    label: program.program_name,
    value: program.burn_rate,
    name: program.program_name,
  }));

  return (
    <section
      id="transformation-programs"
      aria-label="Transformation Programs & Budget Progress"
      data-testid="transformation-programs-widget"
    >
      <SectionHeader
        title="Transformation Programs & Budget Progress"
        subtitle="Top transformation programs, budget burn rate, and benefits realization"
        icon="🔄"
      />

      {programCount > 0 && (
        <div
          style={summaryContainerStyle}
          data-testid="transformation-programs-summary"
          role="region"
          aria-label="Transformation programs summary"
        >
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Programs</p>
            <p style={summaryValueStyle}>{programCount}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total Budget</p>
            <p style={summaryValueStyle}>{formatCurrency(totalBudget)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Actual Spend</p>
            <p style={summaryValueStyle}>{formatCurrency(totalActualSpend)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Remaining</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {formatCurrency(totalRemainingBudget)}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Burn Rate</p>
            <p style={summaryValueStyle}>{formatPercentage(overallBurnRate)}</p>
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

      <LayoutGrid columns={12} gap="md" ariaLabel="Transformation programs metrics grid">
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Program Budget"
            value={totalBudget}
            unit="currency"
            description="Combined budget across all transformation programs"
            ariaLabel={`Total Program Budget: ${formatCurrency(totalBudget)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Actual Spend"
            value={totalActualSpend}
            unit="currency"
            description="Combined actual spend across all programs"
            ariaLabel={`Total Actual Spend: ${formatCurrency(totalActualSpend)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Overall Burn Rate"
            value={overallBurnRate}
            unit="%"
            status={getBurnRateRagStatus(overallBurnRate)}
            trend={overallBurnRate <= 70 ? 'improving' : overallBurnRate <= 90 ? 'stable' : 'declining'}
            description="Percentage of total budget consumed"
            ariaLabel={`Overall Burn Rate: ${formatPercentage(overallBurnRate)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Remaining Budget"
            value={totalRemainingBudget}
            unit="currency"
            trend={totalRemainingBudget > 0 ? 'improving' : 'declining'}
            description="Budget remaining across all programs"
            ariaLabel={`Remaining Budget: ${formatCurrency(totalRemainingBudget)}`}
          />
        </GridItem>
      </LayoutGrid>

      {/* Top 3 Transformation Programs */}
      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        {safePrograms.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: 'var(--spacing-xl, 32px)',
              color: 'var(--color-text-muted, #ADB5BD)',
              fontStyle: 'italic',
              fontSize: 'var(--font-size-sm, 0.875rem)',
            }}
            data-testid="transformation-programs-empty"
          >
            No transformation programs available.
          </div>
        ) : (
          <LayoutGrid columns={12} gap="md" ariaLabel="Top transformation programs grid">
            {safePrograms.map((program) => (
              <GridItem
                key={program.id}
                colSpan={4}
                tabletColSpan={6}
                mobileColSpan={12}
              >
                <Card
                  title={program.name}
                  status={program.rag_status}
                  ariaLabel={`${program.name}: Budget ${formatCurrency(program.budget)}, Actual Spend ${formatCurrency(program.actual_spend)}, Milestone Progress ${formatPercentage(program.milestone_progress)}, Status: ${program.rag_status}`}
                >
                  <div style={programCardBodyStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-xs, 8px)' }}>
                      <RAGIndicator
                        status={program.rag_status}
                        size="sm"
                      />
                      <span style={{
                        fontSize: 'var(--font-size-xs, 0.75rem)',
                        fontWeight: 'var(--font-weight-semibold, 600)',
                        color: 'var(--color-text-secondary, #6C757D)',
                      }}>
                        Burn Rate: {formatPercentage(program.burn_rate)}
                      </span>
                    </div>

                    <div style={programDetailRowStyle}>
                      <span style={programDetailLabelStyle}>Budget</span>
                      <span style={programDetailValueStyle}>{formatCurrency(program.budget)}</span>
                    </div>

                    <div style={programDetailRowStyle}>
                      <span style={programDetailLabelStyle}>Actual Spend</span>
                      <span style={programDetailValueStyle}>{formatCurrency(program.actual_spend)}</span>
                    </div>

                    <div style={programDetailRowStyle}>
                      <span style={programDetailLabelStyle}>Remaining</span>
                      <span style={{
                        ...programDetailValueStyle,
                        color: program.remaining_budget >= 0
                          ? 'var(--color-success-green, #28A745)'
                          : 'var(--color-danger-red, #DC3545)',
                      }}>
                        {formatCurrency(program.remaining_budget)}
                      </span>
                    </div>

                    <div style={programDetailRowStyle}>
                      <span style={programDetailLabelStyle}>Budget Share</span>
                      <span style={programDetailValueStyle}>{formatPercentage(program.budget_share_pct)}</span>
                    </div>

                    <div>
                      <span style={sectionLabelStyle}>Milestone Progress</span>
                      <ProgressBar
                        value={program.milestone_progress}
                        label={`${program.name} milestone progress`}
                        color={getMilestoneColor(program.milestone_progress)}
                        showLabel={true}
                        size="md"
                        animated={false}
                      />
                    </div>

                    {program.benefits_realized && (
                      <div style={{ marginTop: 'var(--spacing-xxs, 4px)' }}>
                        <span style={sectionLabelStyle}>Benefits Realized</span>
                        <p style={benefitsStyle}>
                          {program.benefits_realized}
                        </p>
                      </div>
                    )}

                    {program.key_risks && (
                      <div style={{ marginTop: 'var(--spacing-xxs, 4px)' }}>
                        <span style={sectionLabelStyle}>Key Risks</span>
                        <p style={risksStyle}>
                          {program.key_risks}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              </GridItem>
            ))}
          </LayoutGrid>
        )}
      </div>

      {/* Transformation Progress Against Budget */}
      {safeBudgetPrograms.length > 0 && (
        <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
          <LayoutGrid columns={12} gap="md" ariaLabel="Budget progress summary grid">
            <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
              <MetricCard
                label="Approved Budget"
                value={budgetTotalApprovedBudget}
                unit="currency"
                description="Total approved budget across all programs"
                ariaLabel={`Approved Budget: ${formatCurrency(budgetTotalApprovedBudget)}`}
              />
            </GridItem>
            <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
              <MetricCard
                label="Forecast to Complete"
                value={budgetTotalForecastToComplete}
                unit="currency"
                description="Forecasted total cost to complete all programs"
                ariaLabel={`Forecast to Complete: ${formatCurrency(budgetTotalForecastToComplete)}`}
              />
            </GridItem>
            <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
              <MetricCard
                label="Budget Variance"
                value={budgetTotalVariance}
                unit="currency"
                trend={budgetTotalVariance >= 0 ? 'improving' : 'declining'}
                status={budgetTotalVariance >= 0 ? 'Green' : 'Red'}
                description="Approved budget minus actual spend"
                ariaLabel={`Budget Variance: ${formatCurrency(budgetTotalVariance)}`}
              />
            </GridItem>
            <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
              <MetricCard
                label="Avg Benefit Realization"
                value={budgetAvgBenefitRealization}
                unit="%"
                trend={budgetAvgBenefitRealization >= 60 ? 'improving' : budgetAvgBenefitRealization >= 40 ? 'stable' : 'declining'}
                description="Average benefit realization across programs"
                ariaLabel={`Average Benefit Realization: ${formatPercentage(budgetAvgBenefitRealization)}`}
              />
            </GridItem>
          </LayoutGrid>
        </div>
      )}

      {safeBudgetPrograms.length > 0 && (
        <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
          <LayoutGrid columns={12} gap="md" ariaLabel="Budget burn rate and benefits grid">
            <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
              <Card
                title="Budget Burn Rate"
                ariaLabel="Budget burn rate tracker"
              >
                <Tracker
                  current={budgetTotalActualSpend}
                  target={budgetTotalApprovedBudget}
                  label="Spend vs Approved Budget"
                  unit="currency"
                  color={getBurnRateColor(budgetBurnRate)}
                  size="md"
                  showValues={true}
                  showPercentage={true}
                  animated={false}
                  ariaLabel={`Budget burn rate: ${formatCurrency(budgetTotalActualSpend)} of ${formatCurrency(budgetTotalApprovedBudget)} (${formatPercentage(budgetBurnRate)})`}
                />
                <div
                  style={{
                    marginTop: 'var(--spacing-md, 16px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--spacing-xs, 8px)',
                  }}
                  data-testid="budget-status-details"
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 'var(--font-size-sm, 0.875rem)',
                  }}>
                    <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-danger-red, #DC3545)' }}>
                      Over Budget
                    </span>
                    <span style={{ fontWeight: 'var(--font-weight-bold, 700)', color: 'var(--color-danger-red, #DC3545)' }}>
                      {budgetOverBudgetCount}
                    </span>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 'var(--font-size-sm, 0.875rem)',
                  }}>
                    <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-success-green, #28A745)' }}>
                      Under Budget
                    </span>
                    <span style={{ fontWeight: 'var(--font-weight-bold, 700)', color: 'var(--color-success-green, #28A745)' }}>
                      {budgetUnderBudgetCount}
                    </span>
                  </div>
                </div>
              </Card>
            </GridItem>
            <GridItem colSpan={8} tabletColSpan={6} mobileColSpan={12}>
              <Card
                title="Budget vs Actuals vs Forecast"
                ariaLabel="Budget vs actuals vs forecast grouped bar chart"
              >
                {budgetChartData.length > 0 ? (
                  <Chart
                    type="groupedBar"
                    data={budgetChartData}
                    height={320}
                    ariaLabel={`Budget vs Actuals vs Forecast grouped bar chart with ${budgetChartData.length} programs`}
                    responsive={true}
                  />
                ) : (
                  <div
                    style={{
                      textAlign: 'center',
                      padding: 'var(--spacing-xl, 32px)',
                      color: 'var(--color-text-muted, #ADB5BD)',
                      fontStyle: 'italic',
                      fontSize: 'var(--font-size-sm, 0.875rem)',
                    }}
                  >
                    No budget comparison data available.
                  </div>
                )}
              </Card>
            </GridItem>
          </LayoutGrid>
        </div>
      )}

      {safeBudgetPrograms.length > 0 && (
        <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
          <Card
            title="Program Budget Progress Details"
            ariaLabel="Program budget progress details"
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--spacing-lg, 24px)',
              }}
              data-testid="budget-programs-details"
            >
              {safeBudgetPrograms.map((program) => {
                const programBurnColor = getBurnRateColor(program.burn_rate);
                const isOverBudget = program.over_budget;

                return (
                  <div
                    key={program.id || program.program_id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-sm, 12px)',
                      padding: 'var(--spacing-md, 16px)',
                      backgroundColor: 'var(--color-background-alt, #FAFAFA)',
                      borderRadius: 'var(--radius-lg, 8px)',
                      border: `1px solid ${isOverBudget ? 'var(--color-danger-red, #DC3545)' : 'var(--color-border-light, #E9ECEF)'}`,
                    }}
                    data-testid={`budget-program-${program.program_id}`}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}>
                      <span style={{
                        fontSize: 'var(--font-size-base, 1rem)',
                        fontWeight: 'var(--font-weight-semibold, 600)',
                        color: 'var(--color-text-primary, #212529)',
                      }}>
                        {program.program_name}
                      </span>
                      {isOverBudget && (
                        <RAGIndicator
                          status="Red"
                          label="Over Budget"
                          size="sm"
                        />
                      )}
                      {!isOverBudget && (
                        <RAGIndicator
                          status="Green"
                          label="On Budget"
                          size="sm"
                        />
                      )}
                    </div>

                    <ProgressBar
                      value={program.burn_rate}
                      label={`${program.program_name} burn rate`}
                      color={programBurnColor}
                      showLabel={true}
                      size="md"
                      animated={false}
                    />

                    <LayoutGrid columns={12} gap="sm">
                      <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={6}>
                        <div style={programDetailRowStyle}>
                          <span style={programDetailLabelStyle}>Approved</span>
                          <span style={programDetailValueStyle}>{formatCurrency(program.approved_budget)}</span>
                        </div>
                      </GridItem>
                      <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={6}>
                        <div style={programDetailRowStyle}>
                          <span style={programDetailLabelStyle}>Actual</span>
                          <span style={programDetailValueStyle}>{formatCurrency(program.actual_spend)}</span>
                        </div>
                      </GridItem>
                      <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={6}>
                        <div style={programDetailRowStyle}>
                          <span style={programDetailLabelStyle}>Forecast</span>
                          <span style={programDetailValueStyle}>{formatCurrency(program.forecast_to_complete)}</span>
                        </div>
                      </GridItem>
                      <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={6}>
                        <div style={programDetailRowStyle}>
                          <span style={programDetailLabelStyle}>Variance</span>
                          <span style={{
                            ...programDetailValueStyle,
                            color: program.variance >= 0
                              ? 'var(--color-success-green, #28A745)'
                              : 'var(--color-danger-red, #DC3545)',
                          }}>
                            {program.variance > 0 ? '+' : ''}{formatCurrency(program.variance)}
                          </span>
                        </div>
                      </GridItem>
                    </LayoutGrid>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 'var(--spacing-md, 16px)',
                      flexWrap: 'wrap',
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--spacing-xs, 8px)',
                        fontSize: 'var(--font-size-xs, 0.75rem)',
                      }}>
                        <span style={programDetailLabelStyle}>Variance %:</span>
                        <span style={{
                          fontWeight: 'var(--font-weight-semibold, 600)',
                          color: program.variance_pct >= 0
                            ? 'var(--color-success-green, #28A745)'
                            : 'var(--color-danger-red, #DC3545)',
                        }}>
                          {program.variance_pct > 0 ? '+' : ''}{formatPercentage(program.variance_pct)}
                        </span>
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--spacing-xs, 8px)',
                        fontSize: 'var(--font-size-xs, 0.75rem)',
                      }}>
                        <span style={programDetailLabelStyle}>Benefit Realization:</span>
                        <span style={{
                          fontWeight: 'var(--font-weight-semibold, 600)',
                          color: 'var(--color-text-primary, #212529)',
                        }}>
                          {formatPercentage(program.benefit_realization)}
                        </span>
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--spacing-xs, 8px)',
                        fontSize: 'var(--font-size-xs, 0.75rem)',
                      }}>
                        <span style={programDetailLabelStyle}>Forecast Variance:</span>
                        <span style={{
                          fontWeight: 'var(--font-weight-semibold, 600)',
                          color: program.forecast_variance >= 0
                            ? 'var(--color-success-green, #28A745)'
                            : 'var(--color-danger-red, #DC3545)',
                        }}>
                          {program.forecast_variance > 0 ? '+' : ''}{formatCurrency(program.forecast_variance)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </section>
  );
};

export default TransformationProgramsWidget;