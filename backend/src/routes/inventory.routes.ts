import { Router } from 'express';
import { body } from 'express-validator';
import * as inventoryController from '../controllers/inventory.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { logActivity } from '../middleware/activityLog.middleware';

const router = Router();

router.use(authenticate, requireRole('pharmacy'));

router.get('/', asyncHandler(inventoryController.getMyInventory));
router.get('/low-stock', asyncHandler(inventoryController.getLowStockItems));

router.post(
  '/',
  [
    body('medicineId').isMongoId().withMessage('Valid medicine ID required'),
    body('quantity').isInt({ min: 0 }).withMessage('Quantity must be 0 or more'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be 0 or more'),
  ],
  validate,
  logActivity('INVENTORY_ITEM_ADDED', 'Inventory'),
  asyncHandler(inventoryController.addInventoryItem)
);

router.patch(
  '/:id',
  [
    body('quantity').optional().isInt({ min: 0 }),
    body('price').optional().isFloat({ min: 0 }),
  ],
  validate,
  logActivity('INVENTORY_ITEM_UPDATED', 'Inventory'),
  asyncHandler(inventoryController.updateInventoryItem)
);

router.delete(
  '/:id',
  logActivity('INVENTORY_ITEM_DELETED', 'Inventory'),
  asyncHandler(inventoryController.deleteInventoryItem)
);

export default router;
