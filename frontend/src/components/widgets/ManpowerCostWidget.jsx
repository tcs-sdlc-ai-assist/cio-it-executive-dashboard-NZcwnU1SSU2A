'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectManpowerTotalCost,
  selectManpowerTotalHeadcount,
  selectManpowerCostPerHead,
  selectManpowerByWorkforceType,
  selectManpowerByLocation,
  selectManpowerBreakdown,
  selectManpowerLoading,
  selectManpowerError,
  fetchManpowerData,
} from '../../store/slices/manpowerSlice';
import SectionHeader from '../ui/SectionHeader';
import MetricCard from '../ui/MetricCard';
import Chart from '../ui/Chart';
import Table from '../ui/Table';
import LoadingSpinner from '../ui/LoadingSpinner';
import ErrorMessage from '../ui/ErrorMessage';
import LayoutGrid, { GridItem } from '../layout/LayoutGrid';
import Card from '../ui/Card';
import { formatCurrency, formatPercentage, formatHeadcount, formatCostPerHead } from '../../utils/formatters';

/**
 * ManpowerCostWidget component renders the Manpower Cost section.
 * Displays Internal FTE Cost, Contractor Cost, Partner/Vendor Resource Cost
 * using a stacked bar chart by workforce type. Shows location split
 * (onshore/offshore/nearshore) using a donut chart. Includes a summary
 * table with cost breakdowns.
 * Reads data from the Redux manpower slice.
 * Handles loading and error states with LoadingSpinner and ErrorMessage components.
 *
 * @returns {React.ReactElement} ManpowerCostWidget element
 */
const ManpowerCostWidget = () => {
  const dispatch = useDispatch();
  const totalCost = useSelector(selectManpowerTotalCost);
  const totalHeadcount = useSelector(selectManpowerTotalHeadcount);
  const costPerHead = useSelector(selectManpowerCostPerHead);
  const byWorkforceType = useSelector(selectManpowerByWorkforceType);
  const byLocation = useSelector(selectManpowerByLocation);
  const breakdown = useSelector(selectManpowerBreakdown);
  const loading = useSelector(selectManpowerLoading);
  const error = useSelector(selectManpowerError);

  const handleRetry = () => {
    dispatch(fetchManpowerData());
  };

  if (loading) {
    return (
      <section
        id="manpower"
        aria-label="Manpower Cost"
        data-testid="manpower-cost-widget"
      >
        <SectionHeader
          title="Manpower Cost"
          subtitle="Workforce cost breakdown by type and location"
          icon="👥"
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '200px',
          }}
        >
          <LoadingSpinner size="lg" label="Loading manpower data..." />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        id="manpower"
        aria-label="Manpower Cost"
        data-testid="manpower-cost-widget"
      >
        <SectionHeader
          title="Manpower Cost"
          subtitle="Workforce cost breakdown by type and location"
          icon="👥"
        />
        <ErrorMessage
          message={typeof error === 'string' ? error : 'Failed to load manpower data. Please try again.'}
          onRetry={handleRetry}
          ariaLabel="Manpower data error"
        />
      </section>
    );
  }

  const safeByWorkforceType = Array.isArray(byWorkforceType) ? byWorkforceType : [];
  const safeByLocation = Array.isArray(byLocation) ? byLocation : [];
  const safeBreakdown = Array.isArray(breakdown) ? breakdown : [];

  // Build stacked bar chart data by workforce type with location breakdown
  const stackedBarChartData = safeByWorkforceType.map((type) => {
    const result = {
      label: type.workforce_type,
    };
    if (Array.isArray(type.locations)) {
      for (const loc of type.locations) {
        result[loc.location] = loc.cost;
      }
    }
    return result;
  });

  // Build donut chart data for location split
  const locationDonutChartData = safeByLocation.map((loc) => ({
    label: loc.location,
    value: loc.total_cost,
    name: loc.location,
  }));

  // Build workforce type donut chart data
  const workforceTypeDonutChartData = safeByWorkforceType.map((type) => ({
    label: type.workforce_type,
    value: type.total_cost,
    name: type.workforce_type,
  }));

  // Build breakdown table columns
  const breakdownTableColumns = [
    {
      key: 'workforce_type',
      label: 'Workforce Type',
      sortable: true,
    },
    {
      key: 'location',
      label: 'Location',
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
      key: 'headcount',
      label: 'Headcount',
      sortable: true,
      align: 'right',
      render: (value) => formatHeadcount(value),
    },
    {
      key: 'cost_share_pct',
      label: 'Cost Share',
      sortable: true,
      align: 'right',
      render: (value) => formatPercentage(value),
    },
    {
      key: 'headcount_share_pct',
      label: 'HC Share',
      sortable: true,
      align: 'right',
      render: (value) => formatPercentage(value),
    },
    {
      key: 'cost_per_head',
      label: 'Cost/Head',
      sortable: true,
      align: 'right',
      render: (value) => formatCostPerHead(value),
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

  return (
    <section
      id="manpower"
      aria-label="Manpower Cost"
      data-testid="manpower-cost-widget"
    >
      <SectionHeader
        title="Manpower Cost"
        subtitle="Workforce cost breakdown by type and location"
        icon="👥"
      />

      {totalCost > 0 && (
        <div
          style={summaryContainerStyle}
          data-testid="manpower-summary"
          role="region"
          aria-label="Manpower cost summary"
        >
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total Cost</p>
            <p style={summaryValueStyle}>{formatCurrency(totalCost)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Total Headcount</p>
            <p style={summaryValueStyle}>{formatHeadcount(totalHeadcount)}</p>
          </div>
          <div style={summaryItemStyle}>
            <p style={summaryLabelStyle}>Cost/Head</p>
            <p style={summaryValueStyle}>{formatCostPerHead(costPerHead)}</p>
          </div>
          {safeByWorkforceType.map((type) => (
            <div key={type.workforce_type} style={summaryItemStyle}>
              <p style={summaryLabelStyle}>{type.workforce_type}</p>
              <p style={summaryValueStyle}>{formatCurrency(type.total_cost)}</p>
            </div>
          ))}
        </div>
      )}

      <LayoutGrid columns={12} gap="md" ariaLabel="Manpower cost metrics grid">
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Manpower Cost"
            value={totalCost}
            unit="currency"
            description="Total workforce cost across all types and locations"
            ariaLabel={`Total Manpower Cost: ${formatCurrency(totalCost)}`}
          />
        </GridItem>
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Total Headcount"
            value={totalHeadcount}
            description="Total number of workforce across all types and locations"
            ariaLabel={`Total Headcount: ${formatHeadcount(totalHeadcount)}`}
          />
        </GridItem>
        <GridItem colSpan={4} tabletColSpan={6} mobileColSpan={12}>
          <MetricCard
            label="Average Cost Per Head"
            value={costPerHead}
            unit="currency"
            description="Average cost per workforce member"
            ariaLabel={`Average Cost Per Head: ${formatCostPerHead(costPerHead)}`}
          />
        </GridItem>
      </LayoutGrid>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <LayoutGrid columns={12} gap="md" ariaLabel="Manpower cost charts grid">
          <GridItem colSpan={7} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Cost by Workforce Type"
              ariaLabel="Cost by workforce type stacked bar chart"
            >
              {stackedBarChartData.length > 0 ? (
                <Chart
                  type="stackedBar"
                  data={stackedBarChartData}
                  height={350}
                  ariaLabel={`Cost by workforce type stacked bar chart with ${stackedBarChartData.length} workforce types`}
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
                  No workforce type data available.
                </div>
              )}
              {safeByWorkforceType.length > 0 && (
                <div
                  style={{
                    marginTop: 'var(--spacing-sm, 12px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--spacing-xs, 8px)',
                  }}
                  data-testid="workforce-type-details"
                >
                  {safeByWorkforceType.map((type) => (
                    <div
                      key={type.workforce_type}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 'var(--font-size-sm, 0.875rem)',
                      }}
                    >
                      <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-text-primary, #212529)' }}>
                        {type.workforce_type}
                      </span>
                      <span style={{ color: 'var(--color-text-secondary, #6C757D)' }}>
                        {formatCurrency(type.total_cost)} ({formatPercentage(type.cost_share_pct)}) — {formatHeadcount(type.total_headcount)} heads
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </GridItem>
          <GridItem colSpan={5} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Location Split"
              ariaLabel="Location split donut chart"
            >
              {locationDonutChartData.length > 0 ? (
                <>
                  <Chart
                    type="donut"
                    data={locationDonutChartData}
                    height={300}
                    ariaLabel={`Location split donut chart with ${locationDonutChartData.length} locations`}
                    responsive={true}
                  />
                  <div
                    style={{
                      marginTop: 'var(--spacing-sm, 12px)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--spacing-xs, 8px)',
                    }}
                    data-testid="location-details"
                  >
                    {safeByLocation.map((loc) => (
                      <div
                        key={loc.location}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: 'var(--font-size-sm, 0.875rem)',
                        }}
                      >
                        <span style={{ fontWeight: 'var(--font-weight-semibold, 600)', color: 'var(--color-text-primary, #212529)' }}>
                          {loc.location}
                        </span>
                        <span style={{ color: 'var(--color-text-secondary, #6C757D)' }}>
                          {formatCurrency(loc.total_cost)} ({formatPercentage(loc.cost_share_pct)}) — {formatHeadcount(loc.total_headcount)} heads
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
                  No location data available.
                </div>
              )}
            </Card>
          </GridItem>
        </LayoutGrid>
      </div>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <LayoutGrid columns={12} gap="md" ariaLabel="Manpower cost per head charts grid">
          <GridItem colSpan={6} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Cost Distribution by Workforce Type"
              ariaLabel="Cost distribution by workforce type donut chart"
            >
              {workforceTypeDonutChartData.length > 0 ? (
                <Chart
                  type="donut"
                  data={workforceTypeDonutChartData}
                  height={280}
                  ariaLabel={`Cost distribution by workforce type donut chart with ${workforceTypeDonutChartData.length} types`}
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
                  No workforce type data available.
                </div>
              )}
            </Card>
          </GridItem>
          <GridItem colSpan={6} tabletColSpan={6} mobileColSpan={12}>
            <Card
              title="Cost Per Head by Workforce Type"
              ariaLabel="Cost per head by workforce type bar chart"
            >
              {safeByWorkforceType.length > 0 ? (
                <Chart
                  type="bar"
                  data={safeByWorkforceType.map((type) => ({
                    label: type.workforce_type,
                    value: type.cost_per_head,
                    name: type.workforce_type,
                  }))}
                  height={280}
                  ariaLabel={`Cost per head by workforce type bar chart with ${safeByWorkforceType.length} types`}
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
                  No cost per head data available.
                </div>
              )}
            </Card>
          </GridItem>
        </LayoutGrid>
      </div>

      <div style={{ marginTop: 'var(--spacing-lg, 24px)' }}>
        <Card
          title="Manpower Cost Breakdown"
          ariaLabel="Manpower cost breakdown table"
        >
          {safeBreakdown.length > 0 ? (
            <Table
              columns={breakdownTableColumns}
              data={safeBreakdown}
              filterable={true}
              filterKey="workforce_type"
              ariaLabel="Manpower cost breakdown by workforce type and location"
              striped={true}
              hoverable={true}
              compact={false}
              emptyMessage="No manpower cost data available"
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
              data-testid="manpower-table-empty"
            >
              No manpower cost data available.
            </div>
          )}
        </Card>
      </div>
    </section>
  );
};

export default ManpowerCostWidget;