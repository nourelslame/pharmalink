import { Request, Response } from 'express';
import * as pharmaciesService from '../services/pharmacies.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getPharmacies = async (req: Request, res: Response) => {
  const result = await pharmaciesService.getPharmacies(req.query);
  res.json(new ApiResponse(result.data, undefined, result.pagination));
};

export const getPharmacyById = async (req: Request, res: Response) => {
  const pharmacy = await pharmaciesService.getPharmacyById(req.params.id);
  res.json(new ApiResponse(pharmacy));
};

export const registerPharmacy = async (req: AuthenticatedRequest, res: Response) => {
  const pharmacy = await pharmaciesService.registerPharmacy(req.body, req.user!._id);
  res.status(201).json(new ApiResponse(pharmacy, 'Pharmacy registered and pending approval'));
};

export const updatePharmacy = async (req: AuthenticatedRequest, res: Response) => {
  const pharmacy = await pharmaciesService.updatePharmacy(req.params.id, req.user!._id, req.body);
  res.json(new ApiResponse(pharmacy, 'Pharmacy updated successfully'));
};

export const updatePharmacyStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { status, rejectionReason } = req.body;
  const pharmacy = await pharmaciesService.updatePharmacyStatus(req.params.id, status, rejectionReason);
  res.json(new ApiResponse(pharmacy, `Pharmacy status updated to ${status}`));
};

export const getPharmacyInventory = async (req: Request, res: Response) => {
  const result = await pharmaciesService.getPharmacyInventory(req.params.id, Number(req.query.page), Number(req.query.limit));
  res.json(new ApiResponse(result.data, undefined, result.pagination));
};
