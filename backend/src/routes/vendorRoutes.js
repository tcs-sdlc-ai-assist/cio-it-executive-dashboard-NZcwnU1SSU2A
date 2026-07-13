const express = require('express');
const { getVendorSpend } = require('../services/vendorService');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const { sortBy, order, filter, category, limit } = req.query;

    const vendorFilter = {};
    if (filter) {
      vendorFilter.name = filter;
    }
    if (category) {
      vendorFilter.category = category;
    }

    const hasFilter = Object.keys(vendorFilter).length > 0;

    const vendorData = getVendorSpend(
      sortBy || 'annual_spend',
      order ? order.toUpperCase() : 'DESC',
      hasFilter ? vendorFilter : null
    );

    const vendorLimit = parseInt(limit, 10);
    if (!isNaN(vendorLimit) && vendorLimit > 0) {
      vendorData.vendors = vendorData.vendors.slice(0, vendorLimit);
      vendorData.vendorCount = vendorData.vendors.length;
    }

    return res.status(200).json({
      success: true,
      data: vendorData,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;