const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const { protect } = require('../../shared/middlewares/auth.middleware');

router.get('/stats', protect, dashboardController.getStats);

module.exports = router;
