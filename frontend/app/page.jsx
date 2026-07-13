'use client';

import React, { useState, useCallback } from 'react';
import useDashboardData from '../src/hooks/useDashboardData';
import DashboardLayout from '../src/components/layout/DashboardLayout';
import ErrorBoundary from '../src/components/layout/ErrorBoundary';
import LoadingSpinner from '../src/components/ui/LoadingSpinner';
import ExecutiveScorecardWidget from '../src/components/widgets/ExecutiveScorecardWidget';
import ITFinancialOverviewWidget from '../src/components/widgets/ITFinancialOverviewWidget';
import LicenseSpendSplitWidget from '../src/components/widgets/LicenseSpendSplitWidget';
import VendorSpendWidget from '../src/components/widgets/VendorSpendWidget';
import SupplierSpendWidget from '../src/components/widgets/SupplierSpendWidget';
import MidTermPlanProgressWidget from '../src/components/widgets/MidTermPlanProgressWidget';
import TransformationProgramsWidget from '../src/components/widgets/TransformationProgramsWidget';
import ManpowerCostWidget from '../src/components/widgets/ManpowerCostWidget';

/**
 * Main dashboard page component.
 * Fetches all dashboard data on mount via useDashboardData hook.
 * Composes DashboardLayout with all widget components in order.
 * Each widget is wrapped in ErrorBoundary to prevent cascading failures.
 * Sections have id attributes for sidebar anchor navigation.
 * Shows global loading state while initial data loads.
 *
 * @returns {React.ReactElement} Dashboard page element
 */
export default function DashboardPage() {
  const [activeSection, setActiveSection] = useState('scorecard');
  const { loading, refetch } = useDashboardData();

  const handleNavigate = useCallback((sectionId) => {
    setActiveSection(sectionId);
  }, []);

  if (loading) {
    return (
      <DashboardLayout
        title={process.env.NEXT_PUBLIC_APP_TITLE || 'CIO IT Executive Dashboard'}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 'calc(100vh - 200px)',
            gap: 'var(--spacing-md, 16px)',
          }}
          data-testid="dashboard-loading"
        >
          <LoadingSpinner size="lg" label="Loading dashboard data..." />
          <p
            style={{
              fontSize: 'var(--font-size-sm, 0.875rem)',
              color: 'var(--color-text-muted, #ADB5BD)',
              margin: 0,
            }}
          >
            Fetching data from all sources...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  const sectionSpacingStyle = {
    marginBottom: 'var(--spacing-2xl, 48px)',
  };

  return (
    <DashboardLayout
      title={process.env.NEXT_PUBLIC_APP_TITLE || 'CIO IT Executive Dashboard'}
      activeSection={activeSection}
      onNavigate={handleNavigate}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
        }}
        data-testid="dashboard-content"
      >
        <div style={sectionSpacingStyle}>
          <ErrorBoundary sectionName="Executive CIO Scorecard">
            <ExecutiveScorecardWidget />
          </ErrorBoundary>
        </div>

        <div style={sectionSpacingStyle}>
          <ErrorBoundary sectionName="IT Financial Overview">
            <ITFinancialOverviewWidget />
          </ErrorBoundary>
        </div>

        <div style={sectionSpacingStyle}>
          <ErrorBoundary sectionName="License Spend Split">
            <LicenseSpendSplitWidget />
          </ErrorBoundary>
        </div>

        <div style={sectionSpacingStyle}>
          <ErrorBoundary sectionName="Vendor Spend">
            <VendorSpendWidget />
          </ErrorBoundary>
        </div>

        <div style={sectionSpacingStyle}>
          <ErrorBoundary sectionName="Supplier Spend">
            <SupplierSpendWidget />
          </ErrorBoundary>
        </div>

        <div style={sectionSpacingStyle}>
          <ErrorBoundary sectionName="Mid-Term Plan Progress">
            <MidTermPlanProgressWidget />
          </ErrorBoundary>
        </div>

        <div style={sectionSpacingStyle}>
          <ErrorBoundary sectionName="Transformation Programs">
            <TransformationProgramsWidget />
          </ErrorBoundary>
        </div>

        <div style={{ marginBottom: 'var(--spacing-lg, 24px)' }}>
          <ErrorBoundary sectionName="Manpower Cost">
            <ManpowerCostWidget />
          </ErrorBoundary>
        </div>
      </div>
    </DashboardLayout>
  );
}