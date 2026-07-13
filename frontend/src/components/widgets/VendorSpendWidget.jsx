'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectVendorTotalSpend,
  selectVendorTotalContractValue,
  selectVendorTotalVariance,
  selectVendorTotalSpendVariancePct,
  selectVendorTotalUtilizationPct,
  selectVendorCount,
  selectVendorOverContractCount,
  selectVendorUnderContractCount,
  selectVendorRiskSummary,
  selectVendorByCategory,
  selectVendors,
  selectVendorLoading,
  selectVendorError,
  fetchVendorData,
} from '../../store/slices/vendorSlice';
import SectionHeader from '../ui/SectionHeader';
import MetricCard from '../ui/MetricCard';
import Chart from '../ui/Chart';
import Table from '../ui/Table';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import LayoutGrid, { GridItem } from '../layout/LayoutGrid';
import Card from '../ui/Card';
import RAGIndicator from '../ui/RAGIndicator';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

/**
 * VendorSpendWidget component renders the Vendor Spend section.
 * Displays Top 10 vendor spend table with columns: Vendor Name, Annual Spend,
 * Contract Value, Spend Variance, Dependency Risk (RAG).
 * Table is sortable by any column and filterable by vendor name.
 * Shows summary metrics and vendor spend charts.
 * Reads data from the Redux vendor slice.
 * Handles loading and error states with LoadingSpinner and ErrorMessage components.
 *
 * @returns {React.ReactElement} VendorSpendWidget element
 */
const VendorSpendWidget = () => {
  const dispatch = useDispatch();
  const totalSpend = useSelector(selectVendorTotalSpend);
  const totalContractValue = useSelector(selectVendorTotalContractValue);
  const totalVariance = useSelector(selectVendorTotalVariance);
  const totalSpendVariancePct = useSelector(selectVendorTotalSpendVariancePct);
  const totalUtilizationPct = useSelector(selectVendorTotalUtilizationPct);
  const vendorCount = useSelector(selectVendorCount);
  const overContractCount = useSelector(selectVendorOverContractCount);
  const underContractCount = useSelector(selectVendorUnderContractCount);
  const riskSummary = useSelector(selectVendorRiskSummary);
  const byCategory = useSelector(selectVendorByCategory);
  const vendors = useSelector(selectVendors);
  const loading = useSelector(selectVendorLoading);
  const error = useSelector(selectVendorError);

  const handleRetry = () => {
    dispatch(fetchVendorData({}));
  };

  if (loading) {
    return (
      <section
        id="vendors"
        aria-label="Vendor Spend"
        data-testid="vendor-spend-widget"
      >
        <SectionHeader
          title="Vendor Spend"
          subtitle="Top vendor spend analysis, contract values, and dependency risk"
          icon="🏢"
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
          }}
        >
          <LoadingSpinner size="lg" label="Loading vendor data..." />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        id="vendors"
        aria-label="Vendor Spend"
        data-testid="vendor-spend-widget"
      >
        <SectionHeader
          title="Vendor Spend"
          subtitle="Top vendor spend analysis, contract values, and dependency risk"
          icon="🏢"
        />
        <ErrorMessage
          message={typeof error === 'string' ? error : 'Failed to load vendor data. Please try again.'}
          onRetry={handleRetry}
          ariaLabel="Vendor data error"
        />
      </section>
    );
  }

  const safeVendors = Array.isArray(vendors) ? vendors : [];
  const safeByCategory = Array.isArray(byCategory) ? byCategory : [];

  const vendorTableColumns = [
    {
      key: 'name',
      label: 'Vendor Name',
      sortable: true,
    },
    {
      key: 'annual_spend',
      label: 'Annual Spend',
      sortable: true,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'contract_value',
      label: 'Contract Value',
      sortable: true,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'spend_variance',
      label: 'Spend Variance',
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
      key: 'spend_variance_pct',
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
      key: 'utilization_pct',
      label: 'Utilization',
      sortable: true,
      align: 'right',
      render: (value) => formatPercentage(value),
    },
    {
      key: 'dependency_risk',
      label: 'Dependency Risk',
      sortable: true,
      render: (value) => {
        const ragMap = {
          High: 'Red',
          Medium: 'Amber',
          Low: 'Green',
        };
        const ragStatus = ragMap[value] || 'Red';
        return (
          <RAGIndicator
            status={ragStatus}
            label={value}
            size="sm"
          />
        );
      },
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
    },
  ];

  const vendorSpendChartData = safeVendors.slice(0, 10).map((vendor) => ({
    label: vendor.name,
    value: vendor.annual_spend,
    name: vendor.name,
  }));

  const categoryChartData = safeByCategory.map((cat) => ({
    label: cat.category,
    value: cat.total_spend,
    name: cat.category,
  }));

  const varianceColor = totalVariance >= 0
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

  return (
    <section
      id="vendors"
      aria-label="Vendor Spend"
      data-testid="vendor-spend-widget"
    >
      <SectionHeader
        title="Vendor Spend"
        subtitle="Top vendor spend analysis, contract values, and dependency risk"
        icon="🏢"
      />

      {vendorCount > 0 && (
        <div
          style={summaryContainerStyle}
          data-testid="vendor-summary"
          role="region"
          aria-label="Vendor spend summary"
        >
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Vendors</p>
            <p style={summaryValueStyle}>{vendorCount}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total Spend</p>
            <p style={summaryValueStyle}>{formatCurrency(totalSpend)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Contract Value</p>
            <p style={summaryValueStyle}>{formatCurrency(totalContractValue)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Variance</p>
            <p style={{ ...summaryValueStyle, color: varianceColor }}>
              {formatCurrency(totalVariance)}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Utilization</p>
            <p style={summaryValueStyle}>{formatPercentage(totalUtilizationPct)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Over Contract</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-danger-red, #DC3545)' }}>
              {overContractCount}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Under Contract</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {underContractCount}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>High Risk</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-danger-red, #DC3545)' }}>
              {riskSummary.High || 0}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Medium Risk</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-warning-amber, #FFC107)' }}>
              {riskSummary.Medium || 0}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Low Risk</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {riskSummary.Low || 0}
            </p>
          </div>
        </div>
      )}

      <LayoutGrid columns={12} gap="md" ariaLabel="Vendor spend metrics grid">
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Vendor Spend"
            value={totalSpend}
            unit="currency"
            description="Total annual spend across all vendors"
            ariaLabel={`Total Vendor Spend: ${formatCurrency(totalSpend)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Contract Value"
            value={totalContractValue}
            unit="currency"
            description="Total contract value across all vendors"
            ariaLabel={`Total Contract Value: ${formatCurrency(totalContractValue)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Variance"
            value={totalVariance}
            unit="currency"
            variancePct={totalSpendVariancePct}
            trend={totalVariance >= 0 ? 'improving' : 'declining'}
            description="Contract value minus annual spend"
            ariaLabel={`Total Variance: ${formatCurrency(totalVariance)}`}
          />
        </GridItem>
        <GridItem colSpan={3} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Utilization Rate"
            value={totalUtilizationPct}
            unit="%"
            description="Overall spend utilization against contract value"
            ariaLabel={`Utilization Rate: ${formatPercentage(totalUtilizationPct)}`}
          />
        </GridItem>
      </LayoutGrid>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <LayoutGrid columns={12} gap="md" ariaLabel="Vendor spend charts grid">
          <GridItem colSpan={7} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Top 10 Vendor Spend"
              ariaLabel="Top 10 vendor spend bar chart"
            >
              {vendorSpendChartData.length > 0 ? (
                <Chart
                  type="bar"
                  data={vendorSpendChartData}
                  height={350}
                  ariaLabel={`Top 10 vendor spend bar chart with ${vendorSpendChartData.length} vendors`}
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
                  No vendor spend data available.
                </div>
              )}
            </Card>
          </GridItem>
          <GridItem colSpan={5} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Spend by Category"
              ariaLabel="Vendor spend by category donut chart"
            >
              {categoryChartData.length > 0 ? (
                <>
                  <Chart
                    type="donut"
                    data={categoryChartData}
                    height={280}
                    ariaLabel={`Vendor spend by category donut chart with ${categoryChartData.length} categories`}
                    responsive={true}
                  />
                  <div
                    style={{
                      marginTop: 'var(--spacing-sm, 12px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-xs, 8px)',
                    }}
                    data-testid="vendor-category-details"
                  >
                    {safeByCategory.map((cat) => (
                      <div
                        key={cat.category}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 'var(--font-size-sm, 0.875rem)',
                        }}
                      >
                        <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-text-primary, #212529)' }}>
                          {cat.category}
                        </span>
                        <span style={{ color: 'var(--color-text-secondary, #6C757D)' }}>
                          {formatCurrency(cat.total_spend)} ({cat.vendor_count} vendor{cat.vendor_count !== 1 ? 's' : ''})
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
        </LayoutGrid>
      </div>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <Card
          title="Vendor Spend Breakdown"
          ariaLabel="Vendor spend breakdown table"
        >
          {safeVendors.length > 0 ? (
            <Table
              columns={vendorTableColumns}
              data={safeVendors}
              filterable={true}
              filterKey="name"
              ariaLabel="Vendor spend breakdown by vendor name"
              striped={true}
              hoverable={true}
              compact={false}
              emptyMessage="No vendors available"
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
              data-testid="vendor-table-empty"
            >
              No vendor data available.
            </div>
          )}
        </Card>
      </div>
    </section>
  );
};

export default VendorSpendWidget;