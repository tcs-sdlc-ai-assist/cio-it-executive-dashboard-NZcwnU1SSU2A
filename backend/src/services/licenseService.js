const { getAllLicenses, getLicenseSummary } = require('../repositories/licenseRepository');

const computePercentageOfTotal = (cost, totalCost) => {
  if (totalCost === 0) {
    return 0;
  }
  return Math.round((cost / totalCost) * 10000) / 100;
};

const enrichLicense = (license, totalCost) => {
  const computedPercentage = computePercentageOfTotal(license.cost, totalCost);

  return {
    id: license.id,
    vendor: license.vendor,
    cost: license.cost,
    percentage: license.percentage,
    computed_percentage: computedPercentage,
    yoy_change: license.yoy_change,
    yoy_direction: license.yoy_change > 0 ? 'increase' : license.yoy_change < 0 ? 'decrease' : 'flat',
  };
};

const getLicenseSpend = () => {
  try {
    const summary = getLicenseSummary();

    const enrichedVendors = summary.vendors.map((vendor) =>
      enrichLicense(vendor, summary.totalCost)
    );

    const topVendor = enrichedVendors.length > 0
      ? enrichedVendors.reduce((max, v) => v.cost > max.cost ? v : max, enrichedVendors[0])
      : null;

    const increasingCount = enrichedVendors.filter((v) => v.yoy_change > 0).length;
    const decreasingCount = enrichedVendors.filter((v) => v.yoy_change < 0).length;
    const flatCount = enrichedVendors.filter((v) => v.yoy_change === 0).length;

    const averageYoyChange = enrichedVendors.length > 0
      ? Math.round(
        (enrichedVendors.reduce((sum, v) => sum + v.yoy_change, 0) / enrichedVendors.length) * 100
      ) / 100
      : 0;

    return {
      totalCost: summary.totalCost,
      totalPercentage: summary.totalPercentage,
      vendorCount: enrichedVendors.length,
      averageYoyChange,
      yoySummary: {
        increasing: increasingCount,
        decreasing: decreasingCount,
        flat: flatCount,
      },
      topVendor: topVendor ? {
        vendor: topVendor.vendor,
        cost: topVendor.cost,
        percentage: topVendor.computed_percentage,
      } : null,
      vendors: enrichedVendors,
    };
  } catch (err) {
    console.error('Error in licenseService.getLicenseSpend:', err.message);
    throw err;
  }
};

module.exports = { getLicenseSpend };