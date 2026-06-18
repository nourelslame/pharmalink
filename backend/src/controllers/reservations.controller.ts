import { Request, Response } from 'express';
import * as reservationsService from '../services/reservations.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const createReservation = async (req: AuthenticatedRequest, res: Response) => {
  const reservation = await reservationsService.createReservation(req.user!._id, req.body);
  res.status(201).json(new ApiResponse(reservation, 'Reservation created successfully'));
};

export const getMyReservations = async (req: AuthenticatedRequest, res: Response) => {
  const result = await reservationsService.getMyReservations(req.user!._id, req.user!.role, Number(req.query.page) || 1, Number(req.query.limit) || 20);
  res.json(new ApiResponse(result.data, undefined, result.pagination));
};

export const updateReservationStatus = async (req: AuthenticatedRequest, res: Response) => {
  const { status, pharmacyNote } = req.body;
  const reservation = await reservationsService.updateReservationStatus(req.params.id, req.user!._id, req.user!.role, status, pharmacyNote);
  res.json(new ApiResponse(reservation, `Reservation status updated to ${status}`));
};
