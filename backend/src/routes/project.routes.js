
const { Router } = require('express');
const { body, param } = require('express-validator');
const projectController = require('../controllers/project.controller');
const authenticate = require('../middlewares/authenticate');
const {
  loadOrgMembership,
  requireOrgRole,
} = require('../middlewares/rbac');
const validate = require('../middlewares/validate');

const router = Router({ mergeParams: true });

router.use(authenticate, loadOrgMembership);

router.get('/', projectController.getProjects);

router.get(
  '/:projectId',
  [param('projectId').isInt({ min: 1 }).withMessage('Invalid project ID')],
  validate,
  projectController.getProject
);

router.post(
  '/',
  requireOrgRole('admin', 'member'),
  [
    body('name').trim().notEmpty().isLength({ max: 255 })
      .withMessage('Project name is required and must be under 255 characters'),
    body('description').optional({ nullable: true }).isString(),
    body('status').optional().isIn([
      'planning', 'active', 'on_hold', 'completed', 'cancelled',
    ]),
    body('start_date').optional({ nullable: true }).isISO8601(),
    body('due_date').optional({ nullable: true }).isISO8601(),
  ],
  validate,
  projectController.createProject
);

router.put(
  '/:projectId',
  requireOrgRole('admin', 'member'),
  [
    param('projectId').isInt({ min: 1 }).withMessage('Invalid project ID'),
    body('name').optional().trim().notEmpty().isLength({ max: 255 }),
    body('description').optional({ nullable: true }).isString(),
    body('status').optional().isIn([
      'planning', 'active', 'on_hold', 'completed', 'cancelled',
    ]),
    body('start_date').optional({ nullable: true }).isISO8601(),
    body('due_date').optional({ nullable: true }).isISO8601(),
  ],
  validate,
  projectController.updateProject
);

router.delete(
  '/:projectId',
  requireOrgRole('admin', 'member'),
  [param('projectId').isInt({ min: 1 }).withMessage('Invalid project ID')],
  validate,
  projectController.deleteProject
);

module.exports = router;
