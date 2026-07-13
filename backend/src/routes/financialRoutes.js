const express = require('express');
const { getFinancialOverview } = require('../services/financialService');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const financialData = getFinancialOverview();

    return res.status(200).json({
      success: true,
      data: financialData,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;