import { Router } from 'express';
import * as notificationsController from '../controllers/notifications.controller';
import { authenticate } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(notificationsController.getMyNotifications));
router.patch('/:id/read', asyncHandler(notificationsController.markAsRead));
router.patch('/read-all', asyncHandler(notificationsController.markAllAsRead));

export default router;
