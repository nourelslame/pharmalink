import { Router } from 'express';
import { body } from 'express-validator';
import * as reservationsController from '../controllers/reservations.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logActivity } from '../middleware/activityLog.middleware';

const router = Router();

router.use(authenticate);

router.get('/', asyncHandler(reservationsController.getMyReservations));

router.post(
  '/',
  requireRole('patient'),
  [
    body('pharmacyId').isMongoId().withMessage('Valid pharmacy ID required'),
    body('medicineId').isMongoId().withMessage('Valid medicine ID required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('notes').optional().isString(),
  ],
  validate,
  logActivity('RESERVATION_CREATED', 'Reservation'),
  asyncHandler(reservationsController.createReservation)
);

router.patch(
  '/:id/status',
  [
    body('status').isIn(['pending', 'confirmed', 'ready', 'picked_up', 'cancelled']).withMessage('Invalid status'),
    body('pharmacyNote').optional().isString(),
  ],
  validate,
  logActivity('RESERVATION_STATUS_UPDATED', 'Reservation'),
  asyncHandler(reservationsController.updateReservationStatus)
);

export default router;
