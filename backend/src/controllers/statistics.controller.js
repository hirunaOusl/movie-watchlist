
const statisticsService = require('../services/statistics.service');

const getStatistics = async (req, res, next) => {
  try {
    const statistics = await statisticsService.getStatistics();

    res.status(200).json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStatistics,
};
