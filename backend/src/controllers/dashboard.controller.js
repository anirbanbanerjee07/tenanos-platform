const dashboardModel = require('../models/dashboard.model');
const { success } = require('../utils/response');

async function getDashboard(req, res, next) {
  try {
    const tenantId = req.orgMember.organizationId;

    const [statistics, projects, activity] = await Promise.all([
      dashboardModel.getStatistics(tenantId),
      dashboardModel.getRecentProjects(tenantId),
      dashboardModel.getRecentActivity(tenantId),
    ]);

    return success(
      res,
      { statistics, projects, activity },
      'Dashboard data retrieved successfully'
    );
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboard };