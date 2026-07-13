const express = require('express');
const { getScorecard } = require('../services/scorecardService');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const scorecard = getScorecard();

    return res.status(200).json({
      success: true,
      data: scorecard,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;