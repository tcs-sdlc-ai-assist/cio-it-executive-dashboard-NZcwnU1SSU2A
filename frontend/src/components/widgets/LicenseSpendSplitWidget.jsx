'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectLicenseTotalCost,
  selectLicenseTotalPercentage,
  selectLicenseVendorCount,
  selectLicenseAverageYoyChange,
  selectLicenseYoySummary,
  selectLicenseTopVendor,
  selectLicenseVendors,
  selectLicenseLoading,
  selectLicenseError,
  fetchLicenseData,
} from '../../store/slices/licenseSlice';
import SectionHeader from '../ui/SectionHeader';
import MetricCard from '../ui/MetricCard';
import Chart from '../ui/Chart';
import Table from '../ui/Table';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import LayoutGrid, { GridItem } from '../layout/LayoutGrid';
import Card from '../ui/Card';
import { formatCurrency, formatPercentage, formatYoYChange } from '../../utils/formatters';

/**
 * LicenseSpendSplitWidget component renders the License Spend Split section.
 * Displays license costs by vendor using a donut chart and a breakdown table.
 * Shows total license cost, vendor count, top vendor, and YoY change summary.
 * Reads data from the Redux license slice.
 * Handles loading and error states with LoadingSpinner and ErrorMessage components.
 *
 * @returns {React.ReactElement} LicenseSpendSplitWidget element
 */
const LicenseSpendSplitWidget = () => {
  const dispatch = useDispatch();
  const totalCost = useSelector(selectLicenseTotalCost);
  const totalPercentage = useSelector(selectLicenseTotalPercentage);
  const vendorCount = useSelector(selectLicenseVendorCount);
  const averageYoyChange = useSelector(selectLicenseAverageYoyChange);
  const yoySummary = useSelector(selectLicenseYoySummary);
  const topVendor = useSelector(selectLicenseTopVendor);
  const vendors = useSelector(selectLicenseVendors);
  const loading = useSelector(selectLicenseLoading);
  const error = useSelector(selectLicenseError);

  const handleRetry = () => {
    dispatch(fetchLicenseData());
  };

  if (loading) {
    return (
      <section
        id="licenses"
        aria-label="License Spend Split"
        data-testid="license-spend-split-widget"
      >
        <SectionHeader
          title="License Spend Split"
          subtitle="License costs by vendor and year-over-year trends"
          icon="📄"
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
          }}
        >
          <LoadingSpinner size="lg" label="Loading license data..." />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        id="licenses"
        aria-label="License Spend Split"
        data-testid="license-spend-split-widget"
      >
        <SectionHeader
          title="License Spend Split"
          subtitle="License costs by vendor and year-over-year trends"
          icon="📄"
        />
        <ErrorMessage
          message={typeof error === 'string' ? error : 'Failed to load license data. Please try again.'}
          onRetry={handleRetry}
          ariaLabel="License data error"
        />
      </section>
    );
  }

  const safeVendors = Array.isArray(vendors) ? vendors : [];

  const donutChartData = safeVendors.map((vendor) => ({
    label: vendor.vendor,
    value: vendor.cost,
    name: vendor.vendor,
  }));

  const vendorTableColumns = [
    {
      key: 'vendor',
      label: 'Vendor',
      sortable: true,
    },
    {
      key: 'cost',
      label: 'Cost',
      sortable: true,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'percentage',
      label: 'Share %',
      sortable: true,
      align: 'right',
      render: (value) => formatPercentage(value),
    },
    {
      key: 'computed_percentage',
      label: 'Computed %',
      sortable: true,
      align: 'right',
      render: (value) => formatPercentage(value),
    },
    {
      key: 'yoy_change',
      label: 'YoY Change',
      sortable: true,
      align: 'right',
      render: (value) => {
        const color = value > 0
          ? 'var(--color-danger-red, #DC3545)'
          : value < 0
            ? 'var(--color-success-green, #28A745)'
            : 'var(--color-text-secondary, #6C757D)';
        return (
          <span style={{ color, fontWeight: 600 }}>
            {formatYoYChange(value)}
          </span>
        );
      },
    },
    {
      key: 'yoy_direction',
      label: 'Direction',
      sortable: true,
      render: (value) => {
        const icons = {
          increase: '↑',
          decrease: '↓',
          flat: '→',
        };
        const colors = {
          increase: 'var(--color-danger-red, #DC3545)',
          decrease: 'var(--color-success-green, #28A745)',
          flat: 'var(--color-text-secondary, #6C757D)',
        };
        const labels = {
          increase: 'Increasing',
          decrease: 'Decreasing',
          flat: 'Flat',
        };
        const icon = icons[value] || '→';
        const color = colors[value] || 'var(--color-text-secondary, #6C757D)';
        const label = labels[value] || value || 'Unknown';
        return (
          <span style={{ color, fontWeight: 600 }}>
            {icon} {label}
          </span>
        );
      },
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

  const avgYoyColor = averageYoyChange > 0
    ? 'var(--color-danger-red, #DC3545)'
    : averageYoyChange < 0
      ? 'var(--color-success-green, #28A745)'
      : 'var(--color-text-primary, #212529)';

  return (
    <section
      id="licenses"
      aria-label="License Spend Split"
      data-testid="license-spend-split-widget"
    >
      <SectionHeader
        title="License Spend Split"
        subtitle="License costs by vendor and year-over-year trends"
        icon="📄"
      />

      {totalCost > 0 && (
        <div
          style={summaryContainerStyle}
          data-testid="license-summary"
          role="region"
          aria-label="License spend summary"
        >
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total Cost</p>
            <p style={summaryValueStyle}>{formatCurrency(totalCost)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Vendors</p>
            <p style={summaryValueStyle}>{vendorCount}</p>
          </div>
          {topVendor && (
            <div style={summaryItemStyle}>
              <p style={summaryLabelStyle}>Top Vendor</p>
              <p style={summaryValueStyle}>{topVendor.vendor}</p>
            </div>
          )}
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Avg YoY</p>
            <p style={{ ...summaryValueStyle, color: avgYoyColor }}>
              {formatYoYChange(averageYoyChange)}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Increasing</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-danger-red, #DC3545)' }}>
              {yoySummary.increasing || 0}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Decreasing</p>
            <p style={{ ...summaryValueStyle, color: 'var(--color-success-green, #28A745)' }}>
              {yoySummary.decreasing || 0}
            </p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Flat</p>
            <p style={summaryValueStyle}>
              {yoySummary.flat || 0}
            </p>
          </div>
        </div>
      )}

      <LayoutGrid columns={12} gap="md" ariaLabel="License spend metrics grid">
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total License Cost"
            value={totalCost}
            unit="currency"
            description="Total annual license spend across all vendors"
            ariaLabel={`Total License Cost: ${formatCurrency(totalCost)}`}
          />
        </GridItem>
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Vendor Count"
            value={vendorCount}
            description="Number of license vendors"
            ariaLabel={`Vendor Count: ${vendorCount}`}
          />
        </GridItem>
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Avg YoY Change"
            value={averageYoyChange}
            unit="%"
            trend={averageYoyChange > 0 ? 'increasing' : averageYoyChange < 0 ? 'decreasing' : 'stable'}
            description="Average year-over-year license cost change"
            ariaLabel={`Average YoY Change: ${formatYoYChange(averageYoyChange)}`}
          />
        </GridItem>
      </LayoutGrid>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <LayoutGrid columns={12} gap="md" ariaLabel="License spend charts grid">
          <GridItem colSpan={5} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="License Spend by Vendor"
              ariaLabel="License spend donut chart"
            >
              {donutChartData.length > 0 ? (
                <>
                  <Chart
                    type="donut"
                    data={donutChartData}
                    height={320}
                    ariaLabel={`License spend donut chart with ${donutChartData.length} vendors`}
                    responsive={true}
                  />
                  <div
                    style={{
                      marginTop: 'var(--spacing-sm, 12px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-xs, 8px)',
                    }}
                    data-testid="license-vendor-details"
                  >
                    {safeVendors.map((vendor) => (
                      <div
                        key={vendor.id || vendor.vendor}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 'var(--font-size-sm, 0.875rem)',
                        }}
                      >
                        <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-text-primary, #212529)' }}>
                          {vendor.vendor}
                        </span>
                        <span style={{ color: 'var(--color-text-secondary, #6C757D)' }}>
                          {formatCurrency(vendor.cost)} ({formatPercentage(vendor.percentage)})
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
                  No license spend data available.
                </div>
              )}
            </Card>
          </GridItem>
          <GridItem colSpan={7} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="YoY Cost Change by Vendor"
              ariaLabel="License YoY cost change bar chart"
            >
              {safeVendors.length > 0 ? (
                <Chart
                  type="bar"
                  data={safeVendors.map((vendor) => ({
                    label: vendor.vendor,
                    value: vendor.yoy_change,
                    name: vendor.vendor,
                  }))}
                  height={320}
                  ariaLabel={`Year-over-year license cost change bar chart with ${safeVendors.length} vendors`}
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
                  No YoY change data available.
                </div>
              )}
            </Card>
          </GridItem>
        </LayoutGrid>
      </div>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <Card
          title="License Spend Breakdown"
          ariaLabel="License spend breakdown table"
        >
          {safeVendors.length > 0 ? (
            <Table
              columns={vendorTableColumns}
              data={safeVendors}
              filterable={true}
              filterKey="vendor"
              ariaLabel="License spend breakdown by vendor"
              striped={true}
              hoverable={true}
              compact={false}
              emptyMessage="No license vendors available"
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
              data-testid="license-table-empty"
            >
              No license vendor data available.
            </div>
          )}
        </Card>
      </div>
    </section>
  );
};

export default LicenseSpendSplitWidget;