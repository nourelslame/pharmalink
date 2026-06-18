import { Router } from 'express';
import { body } from 'express-validator';
import * as pharmaciesController from '../controllers/pharmacies.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logActivity } from '../middleware/activityLog.middleware';

const router = Router();

router.get('/', asyncHandler(pharmaciesController.getPharmacies));
router.get('/:id', asyncHandler(pharmaciesController.getPharmacyById));
router.get('/:id/inventory', asyncHandler(pharmaciesController.getPharmacyInventory));

// Pharmacy owner routes
router.post(
  '/',
  authenticate,
  requireRole('pharmacy'),
  [
    body('pharmacyName').notEmpty().withMessage('Pharmacy name is required'),
    body('licenseNumber').notEmpty().withMessage('License number is required'),
    body('address.street').notEmpty().withMessage('Street is required'),
    body('address.city').notEmpty().withMessage('City is required'),
    body('address.wilaya').notEmpty().withMessage('Wilaya is required'),
    body('address.postalCode').notEmpty().withMessage('Postal code is required'),
    body('location.coordinates').isArray({ min: 2, max: 2 }).withMessage('Valid coordinates [lng, lat] required'),
    body('phone').notEmpty().withMessage('Phone is required'),
    body('email').isEmail().withMessage('Valid email is required'),
  ],
  validate,
  logActivity('PHARMACY_REGISTERED', 'Pharmacy'),
  asyncHandler(pharmaciesController.registerPharmacy)
);

router.patch(
  '/:id',
  authenticate,
  requireRole('pharmacy'),
  logActivity('PHARMACY_UPDATED', 'Pharmacy'),
  asyncHandler(pharmaciesController.updatePharmacy)
);

// Admin routes
router.patch(
  '/:id/status',
  authenticate,
  requireRole('admin'),
  [
    body('status').isIn(['active', 'suspended', 'rejected']).withMessage('Invalid status'),
    body('rejectionReason').if(body('status').equals('rejected')).notEmpty().withMessage('Reason required for rejection'),
  ],
  validate,
  logActivity('PHARMACY_STATUS_UPDATED', 'Pharmacy'),
  asyncHandler(pharmaciesController.updatePharmacyStatus)
);

export default router;
