const { Router } = require('express');
const { body, param } = require('express-validator');
const taskController = require('../controllers/task.controller');
const authenticate = require('../middlewares/authenticate');
const {
  loadOrgMembership,
  requireOrgRole,
} = require('../middlewares/rbac');
const validate = require('../middlewares/validate');

const router = Router({ mergeParams: true });

router.use(authenticate, loadOrgMembership);

router.get(
  '/',
  [param('projectId').isInt({ min: 1 })],
  validate,
  taskController.getTasks
);

router.get(
  '/:taskId',
  [
    param('projectId').isInt({ min: 1 }),
    param('taskId').isInt({ min: 1 }),
  ],
  validate,
  taskController.getTask
);

router.post(
  '/',
  requireOrgRole('admin', 'member'),
  [
    body('title').trim().notEmpty().isLength({ max: 255 })
      .withMessage('Task title is required and must be under 255 characters'),
    body('description').optional({ nullable: true }).isString(),
    body('status').optional().isIn([
      'todo', 'in_progress', 'review', 'completed',
    ]),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('assigned_to').optional({ nullable: true }).isInt({ min: 1 }),
    body('due_date').optional({ nullable: true }).isISO8601(),
  ],
  validate,
  taskController.createTask
);

router.put(
  '/:taskId',
  requireOrgRole('admin', 'member'),
  [
    param('projectId').isInt({ min: 1 }),
    param('taskId').isInt({ min: 1 }),
    body('title').optional().trim().notEmpty().isLength({ max: 255 }),
    body('description').optional({ nullable: true }).isString(),
    body('status').optional().isIn([
      'todo', 'in_progress', 'review', 'completed',
    ]),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('assigned_to').optional({ nullable: true }).isInt({ min: 1 }),
    body('due_date').optional({ nullable: true }).isISO8601(),
  ],
  validate,
  taskController.updateTask
);

router.delete(
  '/:taskId',
  requireOrgRole('admin', 'member'),
  [
    param('projectId').isInt({ min: 1 }),
    param('taskId').isInt({ min: 1 }),
  ],
  validate,
  taskController.deleteTask
);

module.exports = router;