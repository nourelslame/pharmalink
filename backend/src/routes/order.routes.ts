import { Router } from 'express';
import { body } from 'express-validator';
import * as ordersController from '../controllers/orders.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logActivity } from '../middleware/activityLog.middleware';

const router = Router();

router.use(authenticate);

// Both pharmacy and supplier can view their orders
router.get('/', asyncHandler(ordersController.getMyOrders));

// Pharmacy routes
router.post(
  '/',
  requireRole('pharmacy'),
  [
    body('supplierId').isMongoId().withMessage('Valid supplier ID required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item required'),
    body('items.*.productId').isMongoId().withMessage('Valid product ID required'),
    body('items.*.productName').notEmpty().withMessage('Product name required'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('items.*.unitPrice').isFloat({ min: 0 }).withMessage('Unit price must be positive'),
  ],
  validate,
  logActivity('ORDER_CREATED', 'Order'),
  asyncHandler(ordersController.createOrder)
);

// Supplier/Pharmacy status update
router.patch(
  '/:id/status',
  [
    body('status').isIn(['accepted', 'rejected', 'processing', 'shipped', 'delivered', 'cancelled']).withMessage('Invalid status'),
  ],
  validate,
  logActivity('ORDER_STATUS_UPDATED', 'Order'),
  asyncHandler(ordersController.updateOrderStatus)
);

export default router;
