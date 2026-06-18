import { Request, Response } from 'express';
import * as ordersService from '../services/orders.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const createOrder = async (req: AuthenticatedRequest, res: Response) => {
  const order = await ordersService.createOrder(req.user!._id, req.body);
  res.status(201).json(new ApiResponse(order, 'Order created successfully'));
};

export const getMyOrders = async (req: AuthenticatedRequest, res: Response) => {
  const { page, limit } = req.query;
  let result;
  
  if (req.user!.role === 'pharmacy') {
    result = await ordersService.getOrdersForPharmacy(req.user!._id, Number(page) || 1, Number(limit) || 20);
  } else if (req.user!.role === 'supplier') {
    result = await ordersService.getOrdersForSupplier(req.user!._id, Number(page) || 1, Number(limit) || 20);
  } else {
    return res.status(403).json(new ApiResponse(null, 'Unauthorized to view orders'));
  }

  res.json(new ApiResponse(result.data, undefined, result.pagination));
};

export const updateOrderStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { status, note } = req.body;
  const order = await ordersService.updateOrderStatus(req.params.id, req.user!._id, req.user!.role, status, note);
  res.json(new ApiResponse(order, `Order status updated to ${status}`));
};
