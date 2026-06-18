import { Router } from 'express';
import { body } from 'express-validator';
import * as suppliersController from '../controllers/suppliers.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logActivity } from '../middleware/activityLog.middleware';

const router = Router();

router.get('/', asyncHandler(suppliersController.getSuppliers));
router.get('/:id', asyncHandler(suppliersController.getSupplierById));

// Supplier owner routes
router.post(
  '/',
  authenticate,
  requireRole('supplier'),
  [
    body('companyName').notEmpty().withMessage('Company name is required'),
    body('registrationNumber').notEmpty().withMessage('Registration number is required'),
    body('address.street').notEmpty().withMessage('Street is required'),
    body('address.city').notEmpty().withMessage('City is required'),
    body('address.wilaya').notEmpty().withMessage('Wilaya is required'),
    body('address.postalCode').notEmpty().withMessage('Postal code is required'),
    body('phone').notEmpty().withMessage('Phone is required'),
    body('email').isEmail().withMessage('Valid email is required'),
  ],
  validate,
  logActivity('SUPPLIER_REGISTERED', 'Supplier'),
  asyncHandler(suppliersController.registerSupplier)
);

router.patch(
  '/:id',
  authenticate,
  requireRole('supplier'),
  logActivity('SUPPLIER_UPDATED', 'Supplier'),
  asyncHandler(suppliersController.updateSupplier)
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
  logActivity('SUPPLIER_STATUS_UPDATED', 'Supplier'),
  asyncHandler(suppliersController.updateSupplierStatus)
);

export default router;
