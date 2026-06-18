import { Router } from 'express';
import { body } from 'express-validator';
import * as usersController from '../controllers/users.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logActivity } from '../middleware/activityLog.middleware';

const router = Router();

// --- My Profile Routes ---
router.use('/me', authenticate);

router.get('/me', asyncHandler(usersController.getProfile));

router.patch(
  '/me',
  [
    body('fullName').optional().isLength({ min: 2, max: 100 }),
    body('phone').optional().matches(/^\+213[567]\d{8}$/),
    body('preferredLanguage').optional().isIn(['fr', 'ar']),
  ],
  validate,
  logActivity('PROFILE_UPDATED', 'User'),
  asyncHandler(usersController.updateProfile)
);

router.patch(
  '/me/password',
  [
    body('newPassword').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  ],
  validate,
  logActivity('PASSWORD_CHANGED', 'User'),
  asyncHandler(usersController.changePassword)
);


// --- Admin User Management Routes ---
const adminRouter = Router();
adminRouter.use(authenticate, requireRole('admin'));

adminRouter.get('/', asyncHandler(usersController.getAllUsers));

adminRouter.patch(
  '/:id/status',
  [body('isActive').isBoolean().withMessage('isActive must be boolean')],
  validate,
  logActivity('USER_STATUS_UPDATED', 'User'),
  asyncHandler(usersController.updateUserStatus)
);

router.use('/admin', adminRouter);

export default router;
