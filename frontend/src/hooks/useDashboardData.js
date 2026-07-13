'use client';

import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchScorecardData, selectScorecardLoading, selectScorecardError } from '../store/slices/scorecardSlice';
import { fetchFinancialData, selectFinancialLoading, selectFinancialError } from '../store/slices/financialSlice';
import { fetchLicenseData, selectLicenseLoading, selectLicenseError } from '../store/slices/licenseSlice';
import { fetchVendorData, selectVendorLoading, selectVendorError } from '../store/slices/vendorSlice';
import {
  fetchSupplierData,
  fetchSupplierTrendsData,
  fetchSavingsTrackerData,
  selectSupplierLoading,
  selectSupplierError,
  selectSupplierTrendsLoading,
  selectSupplierTrendsError,
  selectSavingsLoading,
  selectSavingsError,
} from '../store/slices/supplierSlice';
import {
  fetchMidTermPlanData,
  fetchTopProgramsData,
  fetchBudgetProgressData,
  selectMidTermLoading,
  selectMidTermError,
  selectProgramsLoading,
  selectProgramsError,
  selectBudgetLoading,
  selectBudgetError,
} from '../store/slices/transformationSlice';
import { fetchManpowerData, selectManpowerLoading, selectManpowerError } from '../store/slices/manpowerSlice';

/**
 * Custom React hook that dispatches all Redux async thunks on mount
 * to fetch dashboard data from the backend API.
 *
 * Returns a combined loading/error state for the entire dashboard.
 *
 * @returns {object} Dashboard data state
 * @returns {boolean} return.loading - True if any data source is currently loading
 * @returns {string|null} return.error - First non-null error message, or null if no errors
 * @returns {boolean} return.scorecardLoading - Scorecard loading state
 * @returns {boolean} return.financialLoading - Financial loading state
 * @returns {boolean} return.licenseLoading - License loading state
 * @returns {boolean} return.vendorLoading - Vendor loading state
 * @returns {boolean} return.supplierLoading - Supplier loading state
 * @returns {boolean} return.trendsLoading - Supplier trends loading state
 * @returns {boolean} return.savingsLoading - Savings tracker loading state
 * @returns {boolean} return.midTermLoading - Mid-term plan loading state
 * @returns {boolean} return.programsLoading - Programs loading state
 * @returns {boolean} return.budgetLoading - Budget progress loading state
 * @returns {boolean} return.manpowerLoading - Manpower loading state
 * @returns {function} return.refetch - Function to re-dispatch all data fetching thunks
 */
const useDashboardData = () => {
  const dispatch = useDispatch();

  // Loading states
  const scorecardLoading = useSelector(selectScorecardLoading);
  const financialLoading = useSelector(selectFinancialLoading);
  const licenseLoading = useSelector(selectLicenseLoading);
  const vendorLoading = useSelector(selectVendorLoading);
  const supplierLoading = useSelector(selectSupplierLoading);
  const trendsLoading = useSelector(selectSupplierTrendsLoading);
  const savingsLoading = useSelector(selectSavingsLoading);
  const midTermLoading = useSelector(selectMidTermLoading);
  const programsLoading = useSelector(selectProgramsLoading);
  const budgetLoading = useSelector(selectBudgetLoading);
  const manpowerLoading = useSelector(selectManpowerLoading);

  // Error states
  const scorecardError = useSelector(selectScorecardError);
  const financialError = useSelector(selectFinancialError);
  const licenseError = useSelector(selectLicenseError);
  const vendorError = useSelector(selectVendorError);
  const supplierError = useSelector(selectSupplierError);
  const trendsError = useSelector(selectSupplierTrendsError);
  const savingsError = useSelector(selectSavingsError);
  const midTermError = useSelector(selectMidTermError);
  const programsError = useSelector(selectProgramsError);
  const budgetError = useSelector(selectBudgetError);
  const manpowerError = useSelector(selectManpowerError);

  /**
   * Dispatches all data fetching thunks.
   */
  const fetchAllData = () => {
    dispatch(fetchScorecardData());
    dispatch(fetchFinancialData());
    dispatch(fetchLicenseData());
    dispatch(fetchVendorData({}));
    dispatch(fetchSupplierData(null));
    dispatch(fetchSupplierTrendsData());
    dispatch(fetchSavingsTrackerData());
    dispatch(fetchMidTermPlanData());
    dispatch(fetchTopProgramsData(null));
    dispatch(fetchBudgetProgressData());
    dispatch(fetchManpowerData());
  };

  // Fetch all data on mount
  useEffect(() => {
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const loading = useMemo(() => {
    return (
      scorecardLoading ||
      financialLoading ||
      licenseLoading ||
      vendorLoading ||
      supplierLoading ||
      trendsLoading ||
      savingsLoading ||
      midTermLoading ||
      programsLoading ||
      budgetLoading ||
      manpowerLoading
    );
  }, [
    scorecardLoading,
    financialLoading,
    licenseLoading,
    vendorLoading,
    supplierLoading,
    trendsLoading,
    savingsLoading,
    midTermLoading,
    programsLoading,
    budgetLoading,
    manpowerLoading,
  ]);

  const error = useMemo(() => {
    return (
      scorecardError ||
      financialError ||
      licenseError ||
      vendorError ||
      supplierError ||
      trendsError ||
      savingsError ||
      midTermError ||
      programsError ||
      budgetError ||
      manpowerError ||
      null
    );
  }, [
    scorecardError,
    financialError,
    licenseError,
    vendorError,
    supplierError,
    trendsError,
    savingsError,
    midTermError,
    programsError,
    budgetError,
    manpowerError,
  ]);

  return {
    loading,
    error,
    scorecardLoading,
    financialLoading,
    licenseLoading,
    vendorLoading,
    supplierLoading,
    trendsLoading,
    savingsLoading,
    midTermLoading,
    programsLoading,
    budgetLoading,
    manpowerLoading,
    refetch: fetchAllData,
  };
};

export default useDashboardData;