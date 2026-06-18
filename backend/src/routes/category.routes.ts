import { Router } from 'express';
import { body } from 'express-validator';
import * as categoriesController from '../controllers/categories.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logActivity } from '../middleware/activityLog.middleware';

const router = Router();

router.get('/', asyncHandler(categoriesController.getCategories));
router.get('/:id', asyncHandler(categoriesController.getCategoryById));

// Admin routes
router.use(authenticate, requireRole('admin'));

router.post(
  '/',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('nameFr').notEmpty().withMessage('French name is required'),
    body('nameAr').notEmpty().withMessage('Arabic name is required'),
    body('slug').notEmpty().withMessage('Slug is required'),
    body('icon').notEmpty().withMessage('Icon is required'),
  ],
  validate,
  logActivity('CATEGORY_CREATED', 'Category'),
  asyncHandler(categoriesController.createCategory)
);

router.patch(
  '/:id',
  logActivity('CATEGORY_UPDATED', 'Category'),
  asyncHandler(categoriesController.updateCategory)
);

router.delete(
  '/:id',
  logActivity('CATEGORY_DELETED', 'Category'),
  asyncHandler(categoriesController.deleteCategory)
);

export default router;
