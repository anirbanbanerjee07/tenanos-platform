const { Router } = require('express');
const dashboardController = require('../controllers/dashboard.controller');
const authenticate = require('../middlewares/authenticate');
const { loadOrgMembership } = require('../middlewares/rbac');

const router = Router({ mergeParams: true });

router.use(authenticate, loadOrgMembership);

router.get('/', dashboardController.getDashboard);

module.exports = router;