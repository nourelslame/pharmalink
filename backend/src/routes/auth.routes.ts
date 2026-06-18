import { Router } from 'express';
import { body } from 'express-validator';
import * as authController from '../controllers/auth.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate } from '../middleware/auth.middleware';
import { loginLimiter, registerLimiter, forgotPasswordLimiter } from '../middleware/rateLimit.middleware';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

const algerianPhoneRegex = /^\+213[567]\d{8}$/;

router.post(
  '/register',
  registerLimiter,
  [
    body('fullName').isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
    body('role').isIn(['patient', 'pharmacy', 'supplier']).withMessage('Invalid role'),
    body('phone').matches(algerianPhoneRegex).withMessage('Phone must be a valid Algerian number (+213...)'),
    body('preferredLanguage').optional().isIn(['fr', 'ar']).withMessage('Language must be fr or ar'),
  ],
  validate,
  asyncHandler(authController.register)
);

router.post(
  '/login',
  loginLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  asyncHandler(authController.login)
);

router.post('/refresh', asyncHandler(authController.refresh));
router.post('/logout', authenticate, asyncHandler(authController.logout));

router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  ],
  validate,
  asyncHandler(authController.forgotPassword)
);

router.post(
  '/reset-password',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('Valid OTP is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  ],
  validate,
  asyncHandler(authController.resetPassword)
);

export default router;
