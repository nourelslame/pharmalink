import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/dashboard', asyncHandler(adminController.getDashboardStats));

router.get('/users', asyncHandler(adminController.getUsers));
router.patch('/users/:id/status', asyncHandler(adminController.updateUserStatus));
router.patch('/users/:id/role', asyncHandler(adminController.updateUserRole));
router.delete('/users/:id', asyncHandler(adminController.deleteUser));

router.get('/logs', asyncHandler(adminController.getLogs));
router.get('/analytics', asyncHandler(adminController.getAnalytics));

router.get('/settings', asyncHandler(adminController.getSettings));
router.patch('/settings', asyncHandler(adminController.updateSettings));

export default router;
