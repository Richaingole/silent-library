const { getDashboardStats } = require('../services/dashboardService');

const dashboardStatsHandler = async (req, res) => {
  try {
    const stats = await getDashboardStats();
    res.json(stats);
  } catch (error) {
    console.error('Dashboard stats error:', error.message);
    res.status(500).json({ error: 'Unable to fetch dashboard data' });
  }
};

module.exports = {
  dashboardStatsHandler
};



