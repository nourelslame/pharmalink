import { User } from '../models/User';
import { Pharmacy } from '../models/Pharmacy';
import { Supplier } from '../models/Supplier';
import { Reservation } from '../models/Reservation';
import { Order } from '../models/Order';
import mongoose from 'mongoose';

export const getDashboardStats = async () => {
  const [
    totalUsers,
    totalPharmacies,
    totalSuppliers,
    totalReservations,
    totalOrders,
    recentReservations,
    recentOrders,
  ] = await Promise.all([
    User.countDocuments(),
    Pharmacy.countDocuments(),
    Supplier.countDocuments(),
    Reservation.countDocuments(),
    Order.countDocuments(),
    Reservation.find().sort({ createdAt: -1 }).limit(5).populate('patientId pharmacyId medicineId'),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('pharmacyId supplierId'),
  ]);

  return {
    totals: {
      users: totalUsers,
      pharmacies: totalPharmacies,
      suppliers: totalSuppliers,
      reservations: totalReservations,
      orders: totalOrders,
    },
    recentActivity: {
      reservations: recentReservations,
      orders: recentOrders,
    },
  };
};

export const getUsers = async (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const filters: any = {};
  if (query.role) filters.role = query.role;
  if (query.search) {
    filters.$or = [
      { fullName: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filters).select('-password -refreshTokens').skip(skip).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(filters)
  ]);

  return { users, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
};

export const updateUserStatus = async (id: string, isActive: boolean) => {
  const user = await User.findByIdAndUpdate(id, { isActive }, { new: true }).select('-password -refreshTokens');
  if (!user) throw new Error('User not found');
  // If deactivated, revoke tokens
  if (!isActive) {
    user.refreshTokens = [];
    await user.save();
  }
  return user;
};

export const updateUserRole = async (id: string, role: string, adminId: any) => {
  if (id === adminId.toString()) throw new Error('Cannot change own role');
  const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password -refreshTokens');
  if (!user) throw new Error('User not found');
  return user;
};

export const deleteUser = async (id: string, adminId: any) => {
  if (id === adminId.toString()) throw new Error('Cannot delete self');
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new Error('User not found');
};

export const getLogs = async (query: any) => {
  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 50;
  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    mongoose.model('ActivityLog').find().populate('userId', 'fullName email').skip(skip).limit(limit).sort({ createdAt: -1 }),
    mongoose.model('ActivityLog').countDocuments()
  ]);

  return { logs, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
};

export const getAnalytics = async () => {
  // Simplified analytics logic
  const revenue = await Order.aggregate([
    { $match: { status: 'delivered' } },
    { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } }
  ]);
  return {
    revenue: revenue[0]?.totalRevenue || 0,
  };
};

export const getSettings = async () => {
  let settings = await mongoose.model('SystemSettings').findOne();
  if (!settings) {
    settings = await mongoose.model('SystemSettings').create({
      maintenanceMode: false,
      registrationOpen: true,
      defaultTaxRate: 0.19,
      reservationExpiryHours: 24,
      lowStockDefaultThreshold: 10,
    });
  }
  return settings;
};

export const updateSettings = async (data: any, adminId: any) => {
  let settings = await mongoose.model('SystemSettings').findOne();
  if (!settings) {
    settings = new (mongoose.model('SystemSettings'))();
  }
  Object.assign(settings, data);
  settings.updatedBy = adminId;
  await settings.save();
  return settings;
};
