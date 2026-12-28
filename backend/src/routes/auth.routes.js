
const { Router } = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');

const router = Router();

router.post(
  '/signup',
  [
    body('name')
      .trim()
      .isLength({ min: 2 })
      .withMessage('Name must be at least 2 characters'),

    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),

    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),

    body('orgName')
      .trim()
      .isLength({ min: 2 })
      .withMessage('Tenant name must be at least 2 characters'),
  ],
  validate,
  authController.signup
);

router.post(
  '/login',
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required'),

    body('password')
      .notEmpty()
      .withMessage('Password is required'),
  ],
  validate,
  authController.login
);

router.post(
  '/refresh',
  [
    body('refreshToken')
      .notEmpty()
      .withMessage('Refresh token is required'),
  ],
  validate,
  authController.refresh
);

router.post(
  '/logout',
  [
    body('refreshToken')
      .notEmpty()
      .withMessage('Refresh token is required'),
  ],
  validate,
  authController.logout
);

router.get('/me', authenticate, authController.getMe);

module.exports = router;
