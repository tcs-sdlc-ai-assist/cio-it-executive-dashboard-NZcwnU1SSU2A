const express = require('express');
const { getManpowerCost } = require('../services/manpowerService');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const manpowerData = getManpowerCost();

    return res.status(200).json({
      success: true,
      data: manpowerData,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;