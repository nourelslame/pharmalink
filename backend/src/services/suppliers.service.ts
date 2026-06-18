import { Supplier, ISupplier } from '../models/Supplier';
import { ApiError } from '../utils/ApiError';

export const getSuppliers = async (query: any) => {
  const { status = 'active', page = 1, limit = 20 } = query;
  const filter = { status };

  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    Supplier.find(filter).skip(skip).limit(Number(limit)),
    Supplier.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)),
    },
  };
};

export const getSupplierById = async (id: string) => {
  const supplier = await Supplier.findById(id);
  if (!supplier) {
    throw new ApiError(404, 'NOT_FOUND', 'Supplier not found');
  }
  return supplier;
};

export const registerSupplier = async (data: Partial<ISupplier>, ownerId: string) => {
  const existing = await Supplier.findOne({ ownerId });
  if (existing) {
    throw new ApiError(409, 'CONFLICT', 'User already owns a supplier account');
  }

  return Supplier.create({ ...data, ownerId });
};

export const updateSupplier = async (id: string, ownerId: string, data: Partial<ISupplier>) => {
  const supplier = await Supplier.findOne({ _id: id, ownerId });
  if (!supplier) {
    throw new ApiError(404, 'NOT_FOUND', 'Supplier not found or unauthorized');
  }

  Object.assign(supplier, data);
  await supplier.save();
  return supplier;
};

export const updateSupplierStatus = async (id: string, status: string, rejectionReason?: string) => {
  const supplier = await Supplier.findById(id);
  if (!supplier) {
    throw new ApiError(404, 'NOT_FOUND', 'Supplier not found');
  }

  supplier.status = status as any;
  if (status === 'rejected') {
    supplier.rejectionReason = rejectionReason;
  }

  await supplier.save();
  return supplier;
};
