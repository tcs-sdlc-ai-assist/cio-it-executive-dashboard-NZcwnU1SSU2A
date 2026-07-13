const express = require('express');
const { getLicenseSpend } = require('../services/licenseService');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const licenseData = getLicenseSpend();

    return res.status(200).json({
      success: true,
      data: licenseData,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;