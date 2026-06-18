import { Pharmacy, IPharmacy } from '../models/Pharmacy';
import { Inventory } from '../models/Inventory';
import { ApiError } from '../utils/ApiError';
import { Types } from 'mongoose';

export const getPharmacies = async (query: any) => {
  const { lat, lng, radius = 10, wilaya, status = 'active', page = 1, limit = 20 } = query;
  const filter: any = { status };

  if (wilaya) {
    filter['address.wilaya'] = wilaya;
  }

  if (lat && lng) {
    filter.location = {
      $nearSphere: {
        $geometry: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)],
        },
        $maxDistance: parseFloat(radius) * 1000, // radius in meters
      },
    };
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    Pharmacy.find(filter).skip(skip).limit(Number(limit)),
    Pharmacy.countDocuments(filter),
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

export const getPharmacyById = async (id: string) => {
  const pharmacy = await Pharmacy.findById(id);
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');
  }
  return pharmacy;
};

export const registerPharmacy = async (data: Partial<IPharmacy>, ownerId: string) => {
  const existing = await Pharmacy.findOne({ ownerId });
  if (existing) {
    throw new ApiError(409, 'CONFLICT', 'User already owns a pharmacy');
  }

  return Pharmacy.create({ ...data, ownerId });
};

export const updatePharmacy = async (id: string, ownerId: string, data: Partial<IPharmacy>) => {
  const pharmacy = await Pharmacy.findOne({ _id: id, ownerId });
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found or unauthorized');
  }

  Object.assign(pharmacy, data);
  await pharmacy.save();
  return pharmacy;
};

export const updatePharmacyStatus = async (id: string, status: string, rejectionReason?: string) => {
  const pharmacy = await Pharmacy.findById(id);
  if (!pharmacy) {
    throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');
  }

  pharmacy.status = status as any;
  if (status === 'rejected') {
    pharmacy.rejectionReason = rejectionReason;
  } else if (status === 'active') {
    pharmacy.verifiedAt = new Date();
  }

  await pharmacy.save();
  return pharmacy;
};

export const getPharmacyInventory = async (pharmacyId: string, page = 1, limit = 20) => {
  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    Inventory.find({ pharmacyId, isAvailable: true, quantity: { $gt: 0 } })
      .populate('medicineId')
      .skip(skip)
      .limit(Number(limit)),
    Inventory.countDocuments({ pharmacyId, isAvailable: true, quantity: { $gt: 0 } }),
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
