import { Order, IOrder, IOrderItem } from '../models/Order';
import { Pharmacy } from '../models/Pharmacy';
import { Supplier } from '../models/Supplier';
import { ApiError } from '../utils/ApiError';
import { generateOrderNumber } from '../utils/generateCode';
import { Types } from 'mongoose';

export const createOrder = async (pharmacyOwnerId: string, data: { supplierId: string; items: IOrderItem[]; notes?: string }) => {
  const pharmacy = await Pharmacy.findOne({ ownerId: pharmacyOwnerId });
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');
  }

  const supplier = await Supplier.findById(data.supplierId);
  if (!supplier || supplier.status !== 'active') {
    throw new ApiError(400, 'BAD_REQUEST', 'Invalid or inactive supplier');
  }

  let subtotal = 0;
  for (const item of data.items) {
    item.totalPrice = item.quantity * item.unitPrice;
    subtotal += item.totalPrice;
  }

  const tax = subtotal * 0.19; // 19% VAT in Algeria
  const totalPrice = subtotal + tax;

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    pharmacyId: pharmacy._id,
    supplierId: supplier._id,
    items: data.items,
    subtotal,
    tax,
    totalPrice,
    deliveryAddress: pharmacy.address,
    notes: data.notes,
    statusHistory: [
      { status: 'pending', changedBy: new Types.ObjectId(pharmacyOwnerId) }
    ]
  });

  return order;
};

export const getOrdersForPharmacy = async (pharmacyOwnerId: string, page = 1, limit = 20) => {
  const pharmacy = await Pharmacy.findOne({ ownerId: pharmacyOwnerId });
  if (!pharmacy) throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');

  const skip = (Number(page) - 1) * Number(limit);
  const [data, total] = await Promise.all([
    Order.find({ pharmacyId: pharmacy._id }).populate('supplierId', 'companyName phone email').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Order.countDocuments({ pharmacyId: pharmacy._id })
  ]);

  return { data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } };
};

export const getOrdersForSupplier = async (supplierOwnerId: string, page = 1, limit = 20) => {
  const supplier = await Supplier.findOne({ ownerId: supplierOwnerId });
  if (!supplier) throw new ApiError(404, 'NOT_FOUND', 'Supplier not found');

  const skip = (Number(page) - 1) * Number(limit);
  const [data, total] = await Promise.all([
    Order.find({ supplierId: supplier._id }).populate('pharmacyId', 'pharmacyName phone address').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Order.countDocuments({ supplierId: supplier._id })
  ]);

  return { data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } };
};

export const updateOrderStatus = async (orderId: string, userId: string, userRole: string, status: string, note?: string) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'NOT_FOUND', 'Order not found');

  // Verify ownership
  if (userRole === 'pharmacy') {
    const pharmacy = await Pharmacy.findOne({ ownerId: userId });
    if (!pharmacy || order.pharmacyId.toString() !== pharmacy._id.toString()) throw new ApiError(403, 'FORBIDDEN', 'Unauthorized');
  } else if (userRole === 'supplier') {
    const supplier = await Supplier.findOne({ ownerId: userId });
    if (!supplier || order.supplierId.toString() !== supplier._id.toString()) throw new ApiError(403, 'FORBIDDEN', 'Unauthorized');
  }

  // Basic state machine validation
  const validTransitions: Record<string, string[]> = {
    pending: ['accepted', 'rejected', 'cancelled'],
    accepted: ['processing', 'cancelled'],
    processing: ['shipped'],
    shipped: ['delivered'],
    delivered: [],
    rejected: [],
    cancelled: []
  };

  if (!validTransitions[order.status].includes(status)) {
    throw new ApiError(400, 'BAD_REQUEST', `Cannot transition order from ${order.status} to ${status}`);
  }

  order.status = status as any;
  order.statusHistory.push({
    status: status as any,
    changedBy: new Types.ObjectId(userId),
    note,
    timestamp: new Date()
  });

  if (status === 'delivered') order.deliveredAt = new Date();

  await order.save();
  return order;
};
