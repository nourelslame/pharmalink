import { Response } from 'express';
import * as notificationsService from '../services/notifications.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export const getMyNotifications = async (req: AuthenticatedRequest, res: Response) => {
  const result = await notificationsService.getUserNotifications(req.user!._id, Number(req.query.page) || 1, Number(req.query.limit) || 20);
  res.json(new ApiResponse({
    notifications: result.data,
    unreadCount: result.unreadCount
  }, undefined, result.pagination));
};

export const markAsRead = async (req: AuthenticatedRequest, res: Response) => {
  await notificationsService.markAsRead(req.params.id, req.user!._id);
  res.json(new ApiResponse(null, 'Notification marked as read'));
};

export const markAllAsRead = async (req: AuthenticatedRequest, res: Response) => {
  await notificationsService.markAllAsRead(req.user!._id);
  res.json(new ApiResponse(null, 'All notifications marked as read'));
};
