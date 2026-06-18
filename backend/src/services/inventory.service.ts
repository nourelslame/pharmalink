import { Inventory, IInventory } from '../models/Inventory';
import { Pharmacy } from '../models/Pharmacy';
import { ApiError } from '../utils/ApiError';

export const getMyInventory = async (ownerId: string, query: any) => {
  const pharmacy = await Pharmacy.findOne({ ownerId });
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found for this user');
  }

  const { page = 1, limit = 20, search } = query;
  const filter: any = { pharmacyId: pharmacy._id };

  // To support search, we'd need an aggregate with lookup, but for now just filter by pharmacyId
  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    Inventory.find(filter)
      .populate('medicineId')
      .skip(skip)
      .limit(Number(limit)),
    Inventory.countDocuments(filter),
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

export const addInventoryItem = async (ownerId: string, data: Partial<IInventory>) => {
  const pharmacy = await Pharmacy.findOne({ ownerId });
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');
  }

  const existing = await Inventory.findOne({ pharmacyId: pharmacy._id, medicineId: data.medicineId });
  if (existing) {
    throw new ApiError(409, 'CONFLICT', 'Medicine already exists in inventory, update it instead');
  }

  return Inventory.create({ ...data, pharmacyId: pharmacy._id });
};

export const updateInventoryItem = async (id: string, ownerId: string, data: Partial<IInventory>) => {
  const pharmacy = await Pharmacy.findOne({ ownerId });
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');
  }

  const item = await Inventory.findOne({ _id: id, pharmacyId: pharmacy._id });
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Inventory item not found or unauthorized');
  }

  Object.assign(item, data);
  item.isAvailable = item.quantity > 0 && item.isAvailable;
  await item.save();

  return item;
};

export const deleteInventoryItem = async (id: string, ownerId: string) => {
  const pharmacy = await Pharmacy.findOne({ ownerId });
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');
  }

  const item = await Inventory.findOneAndDelete({ _id: id, pharmacyId: pharmacy._id });
  if (!item) {
    throw new ApiError(404, 'NOT_FOUND', 'Inventory item not found or unauthorized');
  }

  return item;
};

export const getLowStockItems = async (ownerId: string) => {
  const pharmacy = await Pharmacy.findOne({ ownerId });
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');
  }

  return Inventory.find({
    pharmacyId: pharmacy._id,
    $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
  }).populate('medicineId');
};
