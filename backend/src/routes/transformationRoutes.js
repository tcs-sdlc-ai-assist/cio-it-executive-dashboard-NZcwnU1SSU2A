const express = require('express');
const { getMidTermPlan, getTopPrograms, getBudgetProgress } = require('../services/transformationService');

const router = express.Router();

router.get('/midterm', (req, res, next) => {
  try {
    const midTermData = getMidTermPlan();

    return res.status(200).json({
      success: true,
      data: midTermData,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/programs', (req, res, next) => {
  try {
    const { limit } = req.query;

    const programLimit = parseInt(limit, 10);
    const topPrograms = getTopPrograms(!isNaN(programLimit) && programLimit > 0 ? programLimit : 3);

    return res.status(200).json({
      success: true,
      data: topPrograms,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/budget', (req, res, next) => {
  try {
    const budgetData = getBudgetProgress();

    return res.status(200).json({
      success: true,
      data: budgetData,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;