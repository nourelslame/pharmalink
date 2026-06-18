import { Response } from 'express';
import * as inventoryService from '../services/inventory.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getMyInventory = async (req: AuthenticatedRequest, res: Response) => {
  const result = await inventoryService.getMyInventory(req.user!._id, req.query);
  res.json(new ApiResponse(result.data, undefined, result.pagination));
};

export const addInventoryItem = async (req: AuthenticatedRequest, res: Response) => {
  const item = await inventoryService.addInventoryItem(req.user!._id, req.body);
  res.status(201).json(new ApiResponse(item, 'Item added to inventory'));
};

export const updateInventoryItem = async (req: AuthenticatedRequest, res: Response) => {
  const item = await inventoryService.updateInventoryItem(req.params.id, req.user!._id, req.body);
  res.json(new ApiResponse(item, 'Inventory item updated'));
};

export const deleteInventoryItem = async (req: AuthenticatedRequest, res: Response) => {
  await inventoryService.deleteInventoryItem(req.params.id, req.user!._id);
  res.json(new ApiResponse(null, 'Item removed from inventory'));
};

export const getLowStockItems = async (req: AuthenticatedRequest, res: Response) => {
  const items = await inventoryService.getLowStockItems(req.user!._id);
  res.json(new ApiResponse(items));
};
