import { Request, Response } from 'express';
import * as suppliersService from '../services/suppliers.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getSuppliers = async (req: Request, res: Response) => {
  const result = await suppliersService.getSuppliers(req.query);
  res.json(new ApiResponse(result.data, undefined, result.pagination));
};

export const getSupplierById = async (req: Request, res: Response) => {
  const supplier = await suppliersService.getSupplierById(req.params.id);
  res.json(new ApiResponse(supplier));
};

export const registerSupplier = async (req: AuthenticatedRequest, res: Response) => {
  const supplier = await suppliersService.registerSupplier(req.body, req.user!._id);
  res.status(201).json(new ApiResponse(supplier, 'Supplier registered and pending approval'));
};

export const updateSupplier = async (req: AuthenticatedRequest, res: Response) => {
  const supplier = await suppliersService.updateSupplier(req.params.id, req.user!._id, req.body);
  res.json(new ApiResponse(supplier, 'Supplier updated successfully'));
};

export const updateSupplierStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { status, rejectionReason } = req.body;
  const supplier = await suppliersService.updateSupplierStatus(req.params.id, status, rejectionReason);
  res.json(new ApiResponse(supplier, `Supplier status updated to ${status}`));
};
