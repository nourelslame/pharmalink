import { Request, Response } from 'express';
import * as adminService from '../services/admin.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getDashboardStats = async (req: Request, res: Response) => {
  const stats = await adminService.getDashboardStats();
  res.json(new ApiResponse(stats));
};

export const getUsers = async (req: Request, res: Response) => {
  const users = await adminService.getUsers(req.query);
  res.json(new ApiResponse(users));
};

export const updateUserStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { isActive } = req.body;
  const user = await adminService.updateUserStatus(id, isActive);
  res.json(new ApiResponse(user, 'User status updated'));
};

export const updateUserRole = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  const user = await adminService.updateUserRole(id, role, req.user!._id);
  res.json(new ApiResponse(user, 'User role updated'));
};

export const deleteUser = async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  await adminService.deleteUser(id, req.user!._id);
  res.json(new ApiResponse({}, 'User deleted successfully'));
};

export const getLogs = async (req: Request, res: Response) => {
  const logs = await adminService.getLogs(req.query);
  res.json(new ApiResponse(logs));
};

export const getAnalytics = async (req: Request, res: Response) => {
  const analytics = await adminService.getAnalytics();
  res.json(new ApiResponse(analytics));
};

export const getSettings = async (req: Request, res: Response) => {
  const settings = await adminService.getSettings();
  res.json(new ApiResponse(settings));
};

export const updateSettings = async (req: AuthenticatedRequest, res: Response) => {
  const settings = await adminService.updateSettings(req.body, req.user!._id);
  res.json(new ApiResponse(settings, 'Settings updated successfully'));
};
