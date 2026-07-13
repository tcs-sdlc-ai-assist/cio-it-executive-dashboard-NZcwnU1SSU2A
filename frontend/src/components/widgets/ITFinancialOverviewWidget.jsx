'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectFinancialTotalBudget,
  selectFinancialTotalActuals,
  selectFinancialTotalForecast,
  selectFinancialTotalVariance,
  selectFinancialTotalVariancePct,
  selectFinancialTotalUtilizationPct,
  selectFinancialOverBudgetCount,
  selectFinancialUnderBudgetCount,
  selectFinancialCategories,
  selectFinancialBudgetVsActual,
  selectFinancialRunVsChange,
  selectFinancialLoading,
  selectFinancialError,
  fetchFinancialData,
} from '../../store/slices/financialSlice';
import SectionHeader from '../ui/SectionHeader';
import MetricCard from '../ui/MetricCard';
import Chart from '../ui/Chart';
import Table from '../ui/Table';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import LayoutGrid, { GridItem } from '../layout/LayoutGrid';
import Card from '../ui/Card';
import { formatCurrency, formatPercentage } from '../../utils/formatters';
import { determineBudgetRagStatus } from '../../utils/calculations';

/**
 * ITFinancialOverviewWidget component renders the IT Financial Overview section.
 * Displays Total IT Spend, Budget, Actuals, Forecast, Variance as metric cards.
 * Renders Budget vs Actual bar chart using Chart component and Run vs Change Spend breakdown.
 * Shows variance percentage prominently.
 * Reads data from the Redux financial slice.
 * Handles loading and error states with LoadingSpinner and ErrorMessage components.
 *
 * @returns {React.ReactElement} ITFinancialOverviewWidget element
 */
const ITFinancialOverviewWidget = () => {
  const dispatch = useDispatch();
  const totalBudget = useSelector(selectFinancialTotalBudget);
  const totalActuals = useSelector(selectFinancialTotalActuals);
  const totalForecast = useSelector(selectFinancialTotalForecast);
  const totalVariance = useSelector(selectFinancialTotalVariance);
  const totalVariancePct = useSelector(selectFinancialTotalVariancePct);
  const totalUtilizationPct = useSelector(selectFinancialTotalUtilizationPct);
  const overBudgetCount = useSelector(selectFinancialOverBudgetCount);
  const underBudgetCount = useSelector(selectFinancialUnderBudgetCount);
  const categories = useSelector(selectFinancialCategories);
  const budgetVsActual = useSelector(selectFinancialBudgetVsActual);
  const runVsChange = useSelector(selectFinancialRunVsChange);
  const loading = useSelector(selectFinancialLoading);
  const error = useSelector(selectFinancialError);

  const handleRetry = () => {
    dispatch(fetchFinancialData());
  };

  if (loading) {
    return (
      <section
        id="financials"
        aria-label="IT Financial Overview"
        data-testid="it-financial-overview-widget"
      >
        <SectionHeader
          title="IT Financial Overview"
          subtitle="Budget, actuals, forecast, and variance across IT categories"
          icon="💰"
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
          }}
        >
          <LoadingSpinner size="lg" label="Loading financial data..." />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        id="financials"
        aria-label="IT Financial Overview"
        data-testid="it-financial-overview-widget"
      >
        <SectionHeader
          title="IT Financial Overview"
          subtitle="Budget, actuals, forecast, and variance across IT categories"
          icon="💰"
        />
        <ErrorMessage
          message={typeof error === 'string' ? error : 'Failed to load financial data. Please try again.'}
          onRetry={handleRetry}
          ariaLabel="Financial data error"
        />
      </section>
    );
  }

  const safeCategories = Array.isArray(categories) ? categories : [];
  const safeBudgetVsActual = Array.isArray(budgetVsActual) ? budgetVsActual : [];
  const safeRunVsChange = Array.isArray(runVsChange) ? runVsChange : [];

  const overallRagStatus = determineBudgetRagStatus(totalBudget, totalActuals);

  const budgetVsActualChartData = safeBudgetVsActual.map((item) => ({
    label: item.category,
    budget: item.budget,
    actuals: item.actuals,
  }));

  const runVsChangeChartData = safeRunVsChange.map((item) => ({
    label: item.spend_type,
    value: item.totalActuals,
    name: item.spend_type,
  }));

  const categoryTableColumns = [
    {
      key: 'category',
      label: 'Category',
      sortable: true,
    },
    {
      key: 'budget',
      label: 'Budget',
      sortable: true,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'actuals',
      label: 'Actuals',
      sortable: true,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'forecast',
      label: 'Forecast',
      sortable: true,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'variance',
      label: 'Variance',
      sortable: true,
      align: 'right',
      render: (value) => {
        const color = value >= 0
          ? 'var(--color-success-green, #28A745)'
          : 'var(--color-danger-red, #DC3545)';
        const sign = value > 0 ? '+' : '';
        return (
          <span style={{ color, fontWeight: 600 }}>
            {sign}{formatCurrency(value)}
          </span>
        );
      },
    },
    {
      key: 'variance_pct',
      label: 'Variance %',
      sortable: true,
      align: 'right',
      render: (value) => {
        const color = value >= 0
          ? 'var(--color-success-green, #28A745)'
          : 'var(--color-danger-red, #DC3545)';
        const sign = value > 0 ? '+' : '';
        return (
          <span style={{ color, fontWeight: 600 }}>
            {sign}{formatPercentage(value)}
          </span>
        );
      },
    },
    {
      key: 'spend_type',
      label: 'Type',
      sortable: true,
    },
  ];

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

  const varianceColor = totalVariance >= 0
    ? 'var(--color-success-green, #28A745)'
    : 'var(--color-danger-red, #DC3545)';

  return (
    <section
      id="financials"
      aria-label="IT Financial Overview"
      data-testid="it-financial-overview-widget"
    >
      <SectionHeader
        title="IT Financial Overview"
        subtitle="Budget, actuals, forecast, and variance across IT categories"
        icon="💰"
      />

      {totalBudget > 0 && (
        <div
          style={summaryContainerStyle}
          data-testid="financial-summary"
          role="region"
          aria-label="Financial summary"
        >
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Categories</p>
            <p style={summaryValueStyle}>{safeCategories.length}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Over Budget</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-danger-red, #DC3545)' }}>
              {overBudgetCount}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Under Budget</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {underBudgetCount}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Utilization</p>
            <p style={summaryValueStyle}>
              {formatPercentage(totalUtilizationPct)}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Variance</p>
            <p style={{ ...summaryValueStyle, color: varianceColor }}>
              {totalVariancePct > 0 ? '+' : ''}{formatPercentage(totalVariancePct)}
            </p>
          </div>
        </div>
      )}

      <LayoutGrid columns={12} gap="md" ariaLabel="Financial metrics grid">
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Budget"
            value={totalBudget}
            unit="currency"
            status={overallRagStatus}
            description="Approved IT budget for the fiscal year"
            ariaLabel={`Total Budget: ${formatCurrency(totalBudget)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Actuals"
            value={totalActuals}
            unit="currency"
            variance={totalVariance}
            variancePct={totalVariancePct}
            description="Actual IT spend to date"
            ariaLabel={`Total Actuals: ${formatCurrency(totalActuals)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Forecast"
            value={totalForecast}
            unit="currency"
            description="Forecasted IT spend for the fiscal year"
            ariaLabel={`Total Forecast: ${formatCurrency(totalForecast)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Variance"
            value={totalVariance}
            unit="currency"
            variancePct={totalVariancePct}
            trend={totalVariance >= 0 ? 'improving' : 'declining'}
            status={overallRagStatus}
            description="Budget minus actuals — positive means under budget"
            ariaLabel={`Total Variance: ${formatCurrency(totalVariance)} (${totalVariancePct > 0 ? '+' : ''}${formatPercentage(totalVariancePct)})`}
          />
        </GridItem>
      </LayoutGrid>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <LayoutGrid columns={12} gap="md" ariaLabel="Financial charts grid">
          <GridItem colSpan={8} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Budget vs Actuals by Category"
              ariaLabel="Budget vs Actuals bar chart"
            >
              {budgetVsActualChartData.length > 0 ? (
                <Chart
                  type="groupedBar"
                  data={budgetVsActualChartData}
                  height={350}
                  ariaLabel={`Budget vs Actuals grouped bar chart with ${budgetVsActualChartData.length} categories`}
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
                  No budget vs actuals data available.
                </div>
              )}
            </Card>
          </GridItem>
          <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Run vs Change Spend"
              ariaLabel="Run vs Change spend donut chart"
            >
              {runVsChangeChartData.length > 0 ? (
                <>
                  <Chart
                    type="donut"
                    data={runVsChangeChartData}
                    height={280}
                    ariaLabel={`Run vs Change spend donut chart with ${runVsChangeChartData.length} segments`}
                    responsive={true}
                  />
                  <div
                    style={{
                      marginTop: 'var(--spacing-sm, 12px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-xs, 8px)',
                    }}
                    data-testid="run-vs-change-details"
                  >
                    {safeRunVsChange.map((item) => (
                      <div
                        key={item.spend_type}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 'var(--font-size-sm, 0.875rem)',
                        }}
                      >
                        <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-text-primary, #212529)' }}>
                          {item.spend_type}
                        </span>
                        <span style={{ color: 'var(--color-text-secondary, #6C757D)' }}>
                          {formatCurrency(item.totalActuals)} ({formatPercentage(item.budget_share_pct || 0)})
                        </span>
                      </div>
                    ))}
                  </div>
                </>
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
                  No run vs change data available.
                </div>
              )}
            </Card>
          </GridItem>
        </LayoutGrid>
      </div>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <Card
          title="Financial Breakdown by Category"
          ariaLabel="Financial breakdown table"
        >
          {safeCategories.length > 0 ? (
            <Table
              columns={categoryTableColumns}
              data={safeCategories}
              filterable={true}
              filterKey="category"
              ariaLabel="IT Financial breakdown by category"
              striped={true}
              hoverable={true}
              compact={false}
              emptyMessage="No financial categories available"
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
              data-testid="financial-table-empty"
            >
              No financial category data available.
            </div>
          )}
        </Card>
      </div>
    </section>
  );
};

export default ITFinancialOverviewWidget;