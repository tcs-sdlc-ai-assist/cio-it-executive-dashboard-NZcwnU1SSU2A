'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectSupplierTotalSpend,
  selectSupplierTotalSavings,
  selectSupplierCount,
  selectSupplierByStatus,
  selectSupplierByCategory,
  selectSuppliers,
  selectSupplierLoading,
  selectSupplierError,
  selectSupplierTrendsSuppliers,
  selectSupplierTrendsLoading,
  selectSupplierTrendsError,
  selectSavingsTotalSavings,
  selectSavingsTotalSpend,
  selectSavingsPercentage,
  selectSavingsByCategory,
  selectSavingsTopSavers,
  selectSavingsLoading,
  selectSavingsError,
  fetchSupplierData,
  fetchSupplierTrendsData,
  fetchSavingsTrackerData,
  selectSupplierFilterCategory,
  setFilterCategory,
  clearFilterCategory,
} from '../../store/slices/supplierSlice';
import SectionHeader from '../ui/SectionHeader';
import MetricCard from '../ui/MetricCard';
import Chart from '../ui/Chart';
import Table from '../ui/Table';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import LayoutGrid, { GridItem } from '../layout/LayoutGrid';
import Card from '../ui/Card';
import Tracker from '../ui/Tracker';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

/**
 * SupplierSpendWidget component renders the Supplier Spend section.
 * Displays supplier-wise spend table with Procurement Category, Contract Status,
 * and Savings Delivered columns. Includes a line chart for supplier spend trend
 * and a Tracker component for cumulative savings.
 * Filterable by procurement category.
 * Reads data from the Redux supplier slice.
 * Handles loading and error states with LoadingSpinner and ErrorMessage components.
 *
 * @returns {React.ReactElement} SupplierSpendWidget element
 */
const SupplierSpendWidget = () => {
  const dispatch = useDispatch();

  // Supplier spend selectors
  const totalSpend = useSelector(selectSupplierTotalSpend);
  const totalSavings = useSelector(selectSupplierTotalSavings);
  const supplierCount = useSelector(selectSupplierCount);
  const byStatus = useSelector(selectSupplierByStatus);
  const byCategory = useSelector(selectSupplierByCategory);
  const suppliers = useSelector(selectSuppliers);
  const loading = useSelector(selectSupplierLoading);
  const error = useSelector(selectSupplierError);
  const filterCategory = useSelector(selectSupplierFilterCategory);

  // Trends selectors
  const trendsSuppliers = useSelector(selectSupplierTrendsSuppliers);
  const trendsLoading = useSelector(selectSupplierTrendsLoading);
  const trendsError = useSelector(selectSupplierTrendsError);

  // Savings selectors
  const savingsTotalSavings = useSelector(selectSavingsTotalSavings);
  const savingsTotalSpend = useSelector(selectSavingsTotalSpend);
  const savingsPercentage = useSelector(selectSavingsPercentage);
  const savingsByCategory = useSelector(selectSavingsByCategory);
  const savingsTopSavers = useSelector(selectSavingsTopSavers);
  const savingsLoading = useSelector(selectSavingsLoading);
  const savingsError = useSelector(selectSavingsError);

  const isLoading = loading || trendsLoading || savingsLoading;
  const firstError = error || trendsError || savingsError;

  const handleRetry = () => {
    dispatch(fetchSupplierData(filterCategory || null));
    dispatch(fetchSupplierTrendsData());
    dispatch(fetchSavingsTrackerData());
  };

  const handleCategoryFilter = (category) => {
    if (category === filterCategory) {
      dispatch(clearFilterCategory());
      dispatch(fetchSupplierData(null));
    } else {
      dispatch(setFilterCategory(category));
      dispatch(fetchSupplierData(category));
    }
  };

  if (isLoading) {
    return (
      <section
        id="suppliers"
        aria-label="Supplier Spend"
        data-testid="supplier-spend-widget"
      >
        <SectionHeader
          title="Supplier Spend"
          subtitle="Supplier spend analysis, procurement categories, and savings tracking"
          icon="📦"
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
          }}
        >
          <LoadingSpinner size="lg" label="Loading supplier data..." />
        </div>
      </section>
    );
  }

  if (firstError) {
    return (
      <section
        id="suppliers"
        aria-label="Supplier Spend"
        data-testid="supplier-spend-widget"
      >
        <SectionHeader
          title="Supplier Spend"
          subtitle="Supplier spend analysis, procurement categories, and savings tracking"
          icon="📦"
        />
        <ErrorMessage
          message={typeof firstError === 'string' ? firstError : 'Failed to load supplier data. Please try again.'}
          onRetry={handleRetry}
          ariaLabel="Supplier data error"
        />
      </section>
    );
  }

  const safeSuppliers = Array.isArray(suppliers) ? suppliers : [];
  const safeByStatus = Array.isArray(byStatus) ? byStatus : [];
  const safeByCategory = Array.isArray(byCategory) ? byCategory : [];
  const safeTrendsSuppliers = Array.isArray(trendsSuppliers) ? trendsSuppliers : [];
  const safeSavingsByCategory = Array.isArray(savingsByCategory) ? savingsByCategory : [];
  const safeSavingsTopSavers = Array.isArray(savingsTopSavers) ? savingsTopSavers : [];

  // Build trend line chart data from the first supplier's trends (or aggregate)
  // We'll show the first supplier's trend as a representative line chart
  // or aggregate all supplier monthly data
  const trendLineChartData = buildTrendChartData(safeTrendsSuppliers);

  const supplierTableColumns = [
    {
      key: 'name',
      label: 'Supplier Name',
      sortable: true,
    },
    {
      key: 'spend',
      label: 'Spend',
      sortable: true,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'procurement_category',
      label: 'Procurement Category',
      sortable: true,
    },
    {
      key: 'contract_status',
      label: 'Contract Status',
      sortable: true,
      render: (value) => {
        const colorMap = {
          Active: 'var(--color-success-green, #28A745)',
          Expiring: 'var(--color-warning-amber, #FFC107)',
          'Under Review': 'var(--color-info, #17A2B8)',
          Expired: 'var(--color-danger-red, #DC3545)',
        };
        const color = colorMap[value] || 'var(--color-text-primary, #212529)';
        return (
          <span style={{ color, fontWeight: 600 }}>
            {value}
          </span>
        );
      },
    },
    {
      key: 'savings_delivered',
      label: 'Savings Delivered',
      sortable: true,
      align: 'right',
      render: (value) => {
        const color = value > 0
          ? 'var(--color-success-green, #28A745)'
          : 'var(--color-text-secondary, #6C757D)';
        return (
          <span style={{ color, fontWeight: 600 }}>
            {formatCurrency(value)}
          </span>
        );
      },
    },
    {
      key: 'spend_share_pct',
      label: 'Spend Share',
      sortable: true,
      align: 'right',
      render: (value) => formatPercentage(value),
    },
    {
      key: 'savings_pct',
      label: 'Savings %',
      sortable: true,
      align: 'right',
      render: (value) => {
        const color = value > 0
          ? 'var(--color-success-green, #28A745)'
          : 'var(--color-text-secondary, #6C757D)';
        return (
          <span style={{ color, fontWeight: 600 }}>
            {formatPercentage(value)}
          </span>
        );
      },
    },
  ];

  const spendByCategoryChartData = safeByCategory.map((cat) => ({
    label: cat.procurement_category,
    value: cat.total_spend,
    name: cat.procurement_category,
  }));

  const savingsByCategoryChartData = safeSavingsByCategory.map((cat) => ({
    label: cat.procurement_category,
    value: cat.total_savings,
    name: cat.procurement_category,
  }));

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

  const categoryFilterContainerStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--spacing-xs, 8px)',
    marginBottom: 'var(--spacing-md, 16px)',
  };

  const getCategoryButtonStyle = (category) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--spacing-xxs, 4px) var(--spacing-sm, 12px)',
    fontSize: 'var(--font-size-xs, 0.75rem)',
    fontWeight: filterCategory === category ? 'var(--font-weight-bold, 700)' : 'var(--font-weight-medium, 500)',
    lineHeight: 'var(--line-height-tight, 1.2)',
    color: filterCategory === category ? 'var(--color-white, #FFFFFF)' : 'var(--color-text-primary, #212529)',
    backgroundColor: filterCategory === category ? 'var(--color-canon-red, #C4161C)' : 'var(--color-white, #FFFFFF)',
    border: filterCategory === category ? '1px solid var(--color-canon-red, #C4161C)' : '1px solid var(--color-border, #DEE2E6)',
    borderRadius: 'var(--radius-base, 4px)',
    cursor: 'pointer',
    transition: 'var(--transition-fast, 150ms ease-in-out)',
    userSelect: 'none',
  });

  // Unique procurement categories for filter buttons
  const uniqueCategories = [];
  const seenCategories = {};
  for (const cat of safeByCategory) {
    if (!seenCategories[cat.procurement_category]) {
      seenCategories[cat.procurement_category] = true;
      uniqueCategories.push(cat.procurement_category);
    }
  }

  return (
    <section
      id="suppliers"
      aria-label="Supplier Spend"
      data-testid="supplier-spend-widget"
    >
      <SectionHeader
        title="Supplier Spend"
        subtitle="Supplier spend analysis, procurement categories, and savings tracking"
        icon="📦"
      />

      {supplierCount > 0 && (
        <div
          style={summaryContainerStyle}
          data-testid="supplier-summary"
          role="region"
          aria-label="Supplier spend summary"
        >
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Suppliers</p>
            <p style={summaryValueStyle}>{supplierCount}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total Spend</p>
            <p style={summaryValueStyle}>{formatCurrency(totalSpend)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total Savings</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {formatCurrency(totalSavings)}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Savings %</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {formatPercentage(savingsPercentage)}
            </p>
          </div>
          {safeByStatus.map((statusItem) => (
            <div key={statusItem.contract_status} style={summaryItemStyle}>
              <p style={summaryLabelStyle}>{statusItem.contract_status}</p>
              <p style={summaryValueStyle}>{statusItem.count}</p>
            </div>
          ))}
        </div>
      )}

      {uniqueCategories.length > 0 && (
        <div
          style={categoryFilterContainerStyle}
          data-testid="supplier-category-filter"
          role="region"
          aria-label="Filter by procurement category"
        >
          <span
            style={{
              fontSize: 'var(--font-size-sm, 0.875rem)',
              fontWeight: 'var(--font-weight-medium, 500)',
              color: 'var(--color-text-secondary, #6C757D)',
              display: 'flex',
              alignItems: 'center',
              marginRight: 'var(--spacing-xs, 8px)',
            }}
          >
            Filter by Category:
          </span>
          <button
            type="button"
            style={getCategoryButtonStyle('')}
            onClick={() => {
              dispatch(clearFilterCategory());
              dispatch(fetchSupplierData(null));
            }}
            aria-pressed={!filterCategory}
            data-testid="supplier-filter-all"
          >
            All
          </button>
          {uniqueCategories.map((category) => (
            <button
              key={category}
              type="button"
              style={getCategoryButtonStyle(category)}
              onClick={() => handleCategoryFilter(category)}
              aria-pressed={filterCategory === category}
              data-testid={`supplier-filter-${category.replace(/\s+/g, '-').toLowerCase()}`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      <LayoutGrid columns={12} gap="md" ariaLabel="Supplier spend metrics grid">
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Supplier Spend"
            value={totalSpend}
            unit="currency"
            description="Total annual spend across all suppliers"
            ariaLabel={`Total Supplier Spend: ${formatCurrency(totalSpend)}`}
          />
        </GridItem>
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Savings Delivered"
            value={totalSavings}
            unit="currency"
            trend={totalSavings > 0 ? 'improving' : 'stable'}
            description="Total savings delivered across all suppliers"
            ariaLabel={`Total Savings Delivered: ${formatCurrency(totalSavings)}`}
          />
        </GridItem>
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Supplier Count"
            value={supplierCount}
            description="Number of active suppliers"
            ariaLabel={`Supplier Count: ${supplierCount}`}
          />
        </GridItem>
      </LayoutGrid>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <LayoutGrid columns={12} gap="md" ariaLabel="Supplier savings tracker and trend grid">
          <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Cumulative Savings Tracker"
              ariaLabel="Cumulative savings tracker"
            >
              <Tracker
                current={savingsTotalSavings}
                target={savingsTotalSpend}
                label="Savings vs Total Spend"
                unit="currency"
                color="green"
                size="md"
                showValues={true}
                showPercentage={true}
                animated={false}
                ariaLabel={`Savings tracker: ${formatCurrency(savingsTotalSavings)} of ${formatCurrency(savingsTotalSpend)} (${formatPercentage(savingsPercentage)})`}
              />
              {safeSavingsByCategory.length > 0 && (
                <div
                  style={{
                    marginTop: 'var(--spacing-md, 16px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--spacing-xs, 8px)',
                  }}
                  data-testid="savings-category-details"
                >
                  <p
                    style={{
                      fontSize: 'var(--font-size-xs, 0.75rem)',
                      fontWeight: 'var(--font-weight-semibold, 600)',
                      color: 'var(--color-text-secondary, #6C757D)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      margin: 0,
                    }}
                  >
                    Savings by Category
                  </p>
                  {safeSavingsByCategory.map((cat) => (
                    <div
                      key={cat.procurement_category}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 'var(--font-size-sm, 0.875rem)',
                      }}
                    >
                      <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-text-primary, #212529)' }}>
                        {cat.procurement_category}
                      </span>
                      <span style={{ color: 'var(--color-success-green, #28A745)', fontWeight: 600 }}>
                        {formatCurrency(cat.total_savings)} ({formatPercentage(cat.savings_pct || 0)})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </GridItem>
          <GridItem colSpan={8} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Supplier Spend Trend"
              ariaLabel="Supplier spend trend line chart"
            >
              {trendLineChartData.length > 0 ? (
                <Chart
                  type="line"
                  data={trendLineChartData}
                  height={320}
                  ariaLabel={`Supplier spend trend line chart with ${trendLineChartData.length} data points`}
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
                  No supplier trend data available.
                </div>
              )}
            </Card>
          </GridItem>
        </LayoutGrid>
      </div>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <LayoutGrid columns={12} gap="md" ariaLabel="Supplier spend charts grid">
          <GridItem colSpan={5} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Spend by Procurement Category"
              ariaLabel="Spend by procurement category donut chart"
            >
              {spendByCategoryChartData.length > 0 ? (
                <>
                  <Chart
                    type="donut"
                    data={spendByCategoryChartData}
                    height={300}
                    ariaLabel={`Spend by procurement category donut chart with ${spendByCategoryChartData.length} categories`}
                    responsive={true}
                  />
                  <div
                    style={{
                      marginTop: 'var(--spacing-sm, 12px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-xs, 8px)',
                    }}
                    data-testid="supplier-category-details"
                  >
                    {safeByCategory.map((cat) => (
                      <div
                        key={cat.procurement_category}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 'var(--font-size-sm, 0.875rem)',
                        }}
                      >
                        <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-text-primary, #212529)' }}>
                          {cat.procurement_category}
                        </span>
                        <span style={{ color: 'var(--color-text-secondary, #6C757D)' }}>
                          {formatCurrency(cat.total_spend)} ({cat.supplier_count} supplier{cat.supplier_count !== 1 ? 's' : ''})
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
                  No category data available.
                </div>
              )}
            </Card>
          </GridItem>
          <GridItem colSpan={7} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Top Savings Contributors"
              ariaLabel="Top savings contributors bar chart"
            >
              {safeSavingsTopSavers.length > 0 ? (
                <Chart
                  type="bar"
                  data={safeSavingsTopSavers.slice(0, 10).map((supplier) => ({
                    label: supplier.name,
                    value: supplier.savings_delivered,
                    name: supplier.name,
                  }))}
                  height={300}
                  ariaLabel={`Top savings contributors bar chart with ${Math.min(safeSavingsTopSavers.length, 10)} suppliers`}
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
                  No savings data available.
                </div>
              )}
            </Card>
          </GridItem>
        </LayoutGrid>
      </div>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <Card
          title="Supplier Spend Breakdown"
          ariaLabel="Supplier spend breakdown table"
        >
          {safeSuppliers.length > 0 ? (
            <Table
              columns={supplierTableColumns}
              data={safeSuppliers}
              filterable={true}
              filterKey="name"
              ariaLabel="Supplier spend breakdown by supplier name"
              striped={true}
              hoverable={true}
              compact={false}
              emptyMessage="No suppliers available"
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
              data-testid="supplier-table-empty"
            >
              No supplier data available.
            </div>
          )}
        </Card>
      </div>
    </section>
  );
};

/**
 * Builds aggregated trend chart data from supplier trends.
 * Aggregates monthly amounts across all suppliers to show total spend trend.
 *
 * @param {Array<object>} trendsSuppliers - Array of supplier trend objects
 * @returns {Array<object>} Array of data points for line chart { label, value }
 */
const buildTrendChartData = (trendsSuppliers) => {
  if (!Array.isArray(trendsSuppliers) || trendsSuppliers.length === 0) {
    return [];
  }

  const monthlyTotals = {};

  for (const supplier of trendsSuppliers) {
    if (!Array.isArray(supplier.trends)) {
      continue;
    }
    for (const trend of supplier.trends) {
      const month = trend.month;
      if (!month) {
        continue;
      }
      if (!monthlyTotals[month]) {
        monthlyTotals[month] = 0;
      }
      monthlyTotals[month] += trend.amount || 0;
    }
  }

  const sortedMonths = Object.keys(monthlyTotals).sort();

  return sortedMonths.map((month) => ({
    label: month,
    value: Math.round(monthlyTotals[month] * 100) / 100,
    month: month,
  }));
};

export default SupplierSpendWidget;