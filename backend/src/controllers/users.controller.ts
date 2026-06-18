import { Request, Response } from 'express';
import * as usersService from '../services/users.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getProfile = async (req: AuthenticatedRequest, res: Response) => {
  const user = await usersService.getProfile(req.user!._id);
  res.json(new ApiResponse(user));
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response) => {
  const user = await usersService.updateProfile(req.user!._id, req.body);
  res.json(new ApiResponse(user, 'Profile updated successfully'));
};

export const changePassword = async (req: AuthenticatedRequest, res: Response) => {
  await usersService.changePassword(req.user!._id, req.body.newPassword);
  res.json(new ApiResponse(null, 'Password changed successfully'));
};

export const getAllUsers = async (req: Request, res: Response) => {
  const result = await usersService.getAllUsers(req.query);
  res.json(new ApiResponse(result.data, undefined, result.pagination));
};

export const updateUserStatus = async (req: Request, res: Response) => {
  const user = await usersService.updateUserStatus(req.params.id, req.body.isActive);
  res.json(new ApiResponse(user, `User status updated to ${req.body.isActive ? 'active' : 'inactive'}`));
};
