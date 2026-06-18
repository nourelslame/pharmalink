import { Medicine, IMedicine } from '../models/Medicine';
import { ApiError } from '../utils/ApiError';

export const getMedicines = async (query: any) => {
  const { search, category, page = 1, limit = 20 } = query;
  
  const filter: any = { status: 'active' };
  
  if (search) {
    filter.$text = { $search: search };
  }
  
  if (category) {
    filter.category = category;
  }

  const skip = (Number(page) - 1) * Number(limit);
  
  const [data, total] = await Promise.all([
    Medicine.find(filter)
      .populate('category')
      .skip(skip)
      .limit(Number(limit))
      .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 }),
    Medicine.countDocuments(filter),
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

export const getMedicineById = async (id: string) => {
  const medicine = await Medicine.findById(id).populate('category');
  if (!medicine) {
    throw new ApiError(404, 'NOT_FOUND', 'Medicine not found');
  }
  return medicine;
};

export const createMedicine = async (data: Partial<IMedicine>, adminId: string) => {
  return Medicine.create({ ...data, createdBy: adminId });
};

export const updateMedicine = async (id: string, data: Partial<IMedicine>) => {
  const medicine = await Medicine.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!medicine) {
    throw new ApiError(404, 'NOT_FOUND', 'Medicine not found');
  }
  return medicine;
};

export const deleteMedicine = async (id: string) => {
  const medicine = await Medicine.findByIdAndUpdate(id, { status: 'discontinued' }, { new: true });
  if (!medicine) {
    throw new ApiError(404, 'NOT_FOUND', 'Medicine not found');
  }
  return medicine;
};
