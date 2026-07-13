const { getAllSuppliers, getSupplierTrends, getSavingsSummary } = require('../repositories/supplierRepository');

const computeSpendPercentage = (spend, totalSpend) => {
  if (totalSpend === 0) {
    return 0;
  }
  return Math.round((spend / totalSpend) * 10000) / 100;
};

const enrichSupplier = (supplier, totalSpend) => {
  const spendShare = computeSpendPercentage(supplier.spend, totalSpend);
  const savingsPercentage = supplier.spend > 0
    ? Math.round((supplier.savings_delivered / supplier.spend) * 10000) / 100
    : 0;

  return {
    id: supplier.id,
    name: supplier.name,
    spend: supplier.spend,
    procurement_category: supplier.procurement_category,
    contract_status: supplier.contract_status,
    savings_delivered: supplier.savings_delivered,
    spend_share_pct: spendShare,
    savings_pct: savingsPercentage,
  };
};

const getSupplierSpend = (category = null) => {
  try {
    const suppliers = getAllSuppliers(category);

    const totalSpend = suppliers.reduce((sum, s) => sum + s.spend, 0);
    const totalSavings = suppliers.reduce((sum, s) => sum + s.savings_delivered, 0);

    const enrichedSuppliers = suppliers.map((supplier) => enrichSupplier(supplier, totalSpend));

    const statusSummary = {};

    for (const supplier of enrichedSuppliers) {
      const status = supplier.contract_status;
      if (!statusSummary[status]) {
        statusSummary[status] = {
          contract_status: status,
          count: 0,
          total_spend: 0,
        };
      }
      statusSummary[status].count += 1;
      statusSummary[status].total_spend += supplier.spend;
    }

    const categorySummary = {};

    for (const supplier of enrichedSuppliers) {
      const cat = supplier.procurement_category;
      if (!categorySummary[cat]) {
        categorySummary[cat] = {
          procurement_category: cat,
          total_spend: 0,
          total_savings: 0,
          supplier_count: 0,
        };
      }
      categorySummary[cat].total_spend += supplier.spend;
      categorySummary[cat].total_savings += supplier.savings_delivered;
      categorySummary[cat].supplier_count += 1;
    }

    return {
      totalSpend,
      totalSavings,
      supplierCount: enrichedSuppliers.length,
      byStatus: Object.values(statusSummary),
      byCategory: Object.values(categorySummary),
      suppliers: enrichedSuppliers,
    };
  } catch (err) {
    console.error('Error in supplierService.getSupplierSpend:', err.message);
    throw err;
  }
};

const getSupplierSpendTrends = () => {
  try {
    const trends = getSupplierTrends();

    const enrichedTrends = trends.map((supplierTrend) => {
      const totalAmount = supplierTrend.trends.reduce((sum, t) => sum + t.amount, 0);
      const avgAmount = supplierTrend.trends.length > 0
        ? Math.round((totalAmount / supplierTrend.trends.length) * 100) / 100
        : 0;

      const sortedTrends = [...supplierTrend.trends].sort((a, b) => a.month.localeCompare(b.month));

      let trendDirection = 'stable';
      if (sortedTrends.length >= 2) {
        const firstHalf = sortedTrends.slice(0, Math.floor(sortedTrends.length / 2));
        const secondHalf = sortedTrends.slice(Math.floor(sortedTrends.length / 2));

        const firstHalfAvg = firstHalf.reduce((sum, t) => sum + t.amount, 0) / firstHalf.length;
        const secondHalfAvg = secondHalf.reduce((sum, t) => sum + t.amount, 0) / secondHalf.length;

        const changePct = firstHalfAvg > 0
          ? ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100
          : 0;

        if (changePct > 5) {
          trendDirection = 'increasing';
        } else if (changePct < -5) {
          trendDirection = 'decreasing';
        }
      }

      return {
        supplier_id: supplierTrend.supplier_id,
        supplier_name: supplierTrend.supplier_name,
        total_amount: Math.round(totalAmount * 100) / 100,
        avg_monthly_amount: avgAmount,
        trend_direction: trendDirection,
        trends: sortedTrends,
      };
    });

    return {
      supplierCount: enrichedTrends.length,
      suppliers: enrichedTrends,
    };
  } catch (err) {
    console.error('Error in supplierService.getSupplierSpendTrends:', err.message);
    throw err;
  }
};

const getSavingsTracker = () => {
  try {
    const summary = getSavingsSummary();

    const enrichedCategories = summary.byCategory.map((cat) => {
      const savingsPct = cat.total_spend > 0
        ? Math.round((cat.total_savings / cat.total_spend) * 10000) / 100
        : 0;

      return {
        ...cat,
        savings_pct: savingsPct,
      };
    });

    const enrichedSuppliers = summary.suppliers.map((supplier) => {
      const savingsPct = supplier.spend > 0
        ? Math.round((supplier.savings_delivered / supplier.spend) * 10000) / 100
        : 0;

      return {
        ...supplier,
        savings_pct: savingsPct,
      };
    });

    const topSavers = [...enrichedSuppliers]
      .sort((a, b) => b.savings_delivered - a.savings_delivered);

    return {
      totalSavings: summary.totalSavings,
      totalSpend: summary.totalSpend,
      savingsPercentage: summary.savingsPercentage,
      supplierCount: enrichedSuppliers.length,
      byCategory: enrichedCategories,
      topSavers,
      suppliers: enrichedSuppliers,
    };
  } catch (err) {
    console.error('Error in supplierService.getSavingsTracker:', err.message);
    throw err;
  }
};

module.exports = { getSupplierSpend, getSupplierSpendTrends, getSavingsTracker };