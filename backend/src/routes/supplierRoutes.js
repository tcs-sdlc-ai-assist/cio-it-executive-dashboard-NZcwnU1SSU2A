const express = require('express');
const { getSupplierSpend, getSupplierSpendTrends, getSavingsTracker } = require('../services/supplierService');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const { category } = req.query;

    const supplierData = getSupplierSpend(category || null);

    return res.status(200).json({
      success: true,
      data: supplierData,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/trends', (req, res, next) => {
  try {
    const trendsData = getSupplierSpendTrends();

    return res.status(200).json({
      success: true,
      data: trendsData,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/savings', (req, res, next) => {
  try {
    const savingsData = getSavingsTracker();

    return res.status(200).json({
      success: true,
      data: savingsData,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;