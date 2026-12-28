
const { Router } = require('express');
const { body } = require('express-validator');
const orgController = require('../controllers/org.controller');
const authenticate = require('../middlewares/authenticate');
const {
  loadOrgMembership,
  requireOrgRole,
} = require('../middlewares/rbac');
const validate = require('../middlewares/validate');

const router = Router();

router.use(authenticate);

router.get('/:orgId', loadOrgMembership, orgController.getOrganization);

router.get(
  '/:orgId/members',
  loadOrgMembership,
  orgController.getMembers
);

router.post(
  '/:orgId/members',
  loadOrgMembership,
  requireOrgRole('admin'),
  [
    body('email').isEmail().normalizeEmail()
      .withMessage('Valid email is required'),
    body('role').optional().isIn(['member', 'viewer'])
      .withMessage('Role must be member or viewer'),
  ],
  validate,
  orgController.addMember
);

module.exports = router;
