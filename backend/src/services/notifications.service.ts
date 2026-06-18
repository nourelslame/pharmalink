import { Notification, INotification } from '../models/Notification';
import { getIO } from '../socket/socket';
import { Types } from 'mongoose';

export const createNotification = async (data: Partial<INotification>) => {
  const notification = await Notification.create(data);
  
  // Emit real-time event
  try {
    const io = getIO();
    io.to(`user:${data.recipientId}`).emit('new_notification', notification);
  } catch (err) {
    // Socket might not be initialized during testing or some batch jobs
  }

  return notification;
};

export const getUserNotifications = async (userId: string, page = 1, limit = 20) => {
  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    Notification.find({ recipientId: userId }).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Notification.countDocuments({ recipientId: userId }),
  ]);

  const unreadCount = await Notification.countDocuments({ recipientId: userId, isRead: false });

  return {
    data,
    unreadCount,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)),
    },
  };
};

export const markAsRead = async (id: string, userId: string) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipientId: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
  return notification;
};

export const markAllAsRead = async (userId: string) => {
  await Notification.updateMany(
    { recipientId: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  );
};
