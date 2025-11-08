const express = require('express');
const { dashboardStatsHandler } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/stats', dashboardStatsHandler);

module.exports = router;



