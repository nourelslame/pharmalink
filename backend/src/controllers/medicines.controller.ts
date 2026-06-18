import { Request, Response } from 'express';
import * as medicinesService from '../services/medicines.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getMedicines = async (req: Request, res: Response) => {
  const result = await medicinesService.getMedicines(req.query);
  res.json(new ApiResponse(result.data, undefined, result.pagination));
};

export const getMedicineById = async (req: Request, res: Response) => {
  const medicine = await medicinesService.getMedicineById(req.params.id);
  res.json(new ApiResponse(medicine));
};

export const createMedicine = async (req: AuthenticatedRequest, res: Response) => {
  const medicine = await medicinesService.createMedicine(req.body, req.user!._id);
  res.status(201).json(new ApiResponse(medicine, 'Medicine created successfully'));
};

export const updateMedicine = async (req: AuthenticatedRequest, res: Response) => {
  const medicine = await medicinesService.updateMedicine(req.params.id, req.body);
  res.json(new ApiResponse(medicine, 'Medicine updated successfully'));
};

export const deleteMedicine = async (req: AuthenticatedRequest, res: Response) => {
  await medicinesService.deleteMedicine(req.params.id);
  res.json(new ApiResponse(null, 'Medicine discontinued successfully'));
};
