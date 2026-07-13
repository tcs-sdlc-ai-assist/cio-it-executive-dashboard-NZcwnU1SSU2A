const { getTopVendors, getAllVendors } = require('../repositories/vendorRepository');

const computeSpendVariancePercentage = (contractValue, annualSpend) => {
  if (contractValue === 0) {
    return 0;
  }
  return Math.round(((contractValue - annualSpend) / contractValue) * 10000) / 100;
};

const computeUtilizationPercentage = (contractValue, annualSpend) => {
  if (contractValue === 0) {
    return 0;
  }
  return Math.round((annualSpend / contractValue) * 10000) / 100;
};

const enrichVendor = (vendor, totalSpend) => {
  const spendVariancePct = computeSpendVariancePercentage(vendor.contract_value, vendor.annual_spend);
  const utilization = computeUtilizationPercentage(vendor.contract_value, vendor.annual_spend);
  const spendShare = totalSpend > 0
    ? Math.round((vendor.annual_spend / totalSpend) * 10000) / 100
    : 0;

  return {
    id: vendor.id,
    name: vendor.name,
    annual_spend: vendor.annual_spend,
    contract_value: vendor.contract_value,
    spend_variance: vendor.spend_variance,
    spend_variance_pct: spendVariancePct,
    utilization_pct: utilization,
    spend_share_pct: spendShare,
    dependency_risk: vendor.dependency_risk,
    category: vendor.category,
    over_contract: vendor.annual_spend > vendor.contract_value,
  };
};

const getVendorSpend = (sortBy = 'annual_spend', order = 'DESC', filter = null) => {
  try {
    const vendors = getAllVendors(sortBy, order, filter);

    const totalSpend = vendors.reduce((sum, v) => sum + v.annual_spend, 0);
    const totalContractValue = vendors.reduce((sum, v) => sum + v.contract_value, 0);
    const totalVariance = vendors.reduce((sum, v) => sum + v.spend_variance, 0);

    const enrichedVendors = vendors.map((vendor) => enrichVendor(vendor, totalSpend));

    const overContractCount = enrichedVendors.filter((v) => v.over_contract).length;
    const underContractCount = enrichedVendors.filter((v) => !v.over_contract).length;

    const riskSummary = {
      High: 0,
      Medium: 0,
      Low: 0,
    };

    for (const vendor of enrichedVendors) {
      const risk = vendor.dependency_risk;
      if (riskSummary[risk] !== undefined) {
        riskSummary[risk] += 1;
      }
    }

    const categorySummary = {};

    for (const vendor of enrichedVendors) {
      const cat = vendor.category;
      if (!categorySummary[cat]) {
        categorySummary[cat] = {
          category: cat,
          total_spend: 0,
          total_contract_value: 0,
          vendor_count: 0,
        };
      }
      categorySummary[cat].total_spend += vendor.annual_spend;
      categorySummary[cat].total_contract_value += vendor.contract_value;
      categorySummary[cat].vendor_count += 1;
    }

    const totalSpendVariancePct = computeSpendVariancePercentage(totalContractValue, totalSpend);
    const totalUtilizationPct = computeUtilizationPercentage(totalContractValue, totalSpend);

    return {
      totalSpend,
      totalContractValue,
      totalVariance,
      totalSpendVariancePct: totalSpendVariancePct,
      totalUtilizationPct: totalUtilizationPct,
      vendorCount: enrichedVendors.length,
      overContractCount,
      underContractCount,
      riskSummary,
      byCategory: Object.values(categorySummary),
      vendors: enrichedVendors,
    };
  } catch (err) {
    console.error('Error in vendorService.getVendorSpend:', err.message);
    throw err;
  }
};

module.exports = { getVendorSpend };