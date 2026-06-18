import { Router } from 'express';
import { body } from 'express-validator';
import * as medicinesController from '../controllers/medicines.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logActivity } from '../middleware/activityLog.middleware';

const router = Router();

router.get('/', asyncHandler(medicinesController.getMedicines));
router.get('/:id', asyncHandler(medicinesController.getMedicineById));

// Admin routes
router.use(authenticate, requireRole('admin'));

router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('nameFr').notEmpty().withMessage('French name is required'),
    body('nameAr').notEmpty().withMessage('Arabic name is required'),
    body('genericName').notEmpty().withMessage('Generic name is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('descriptionAr').notEmpty().withMessage('Arabic description is required'),
    body('category').isMongoId().withMessage('Valid category ID is required'),
    body('manufacturer').notEmpty().withMessage('Manufacturer is required'),
    body('countryOfOrigin').notEmpty().withMessage('Country of origin is required'),
    body('dosageForms').isArray({ min: 1 }).withMessage('At least one dosage form is required'),
    body('strength').notEmpty().withMessage('Strength is required'),
  ],
  validate,
  logActivity('MEDICINE_CREATED', 'Medicine'),
  asyncHandler(medicinesController.createMedicine)
);

router.patch(
  '/:id',
  logActivity('MEDICINE_UPDATED', 'Medicine'),
  asyncHandler(medicinesController.updateMedicine)
);

router.delete(
  '/:id',
  logActivity('MEDICINE_DELETED', 'Medicine'),
  asyncHandler(medicinesController.deleteMedicine)
);

export default router;
