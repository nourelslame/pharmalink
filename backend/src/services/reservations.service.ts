import { Reservation } from '../models/Reservation';
import { Inventory } from '../models/Inventory';
import { Pharmacy } from '../models/Pharmacy';
import { ApiError } from '../utils/ApiError';
import { generateReservationCode } from '../utils/generateCode';
import { Types } from 'mongoose';

export const createReservation = async (patientId: string, data: { pharmacyId: string; medicineId: string; quantity: number; notes?: string }) => {
  const pharmacy = await Pharmacy.findById(data.pharmacyId);
  if (!pharmacy || pharmacy.status !== 'active') throw new ApiError(400, 'BAD_REQUEST', 'Pharmacy not available');

  const inventory = await Inventory.findOne({ pharmacyId: data.pharmacyId, medicineId: data.medicineId });
  if (!inventory || !inventory.isAvailable || inventory.quantity < data.quantity) {
    throw new ApiError(400, 'BAD_REQUEST', 'Not enough quantity in stock');
  }

  const reservation = await Reservation.create({
    reservationCode: generateReservationCode(),
    patientId,
    pharmacyId: data.pharmacyId,
    medicineId: data.medicineId,
    quantity: data.quantity,
    unitPrice: inventory.price,
    totalPrice: inventory.price * data.quantity,
    notes: data.notes,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  });

  // Decrease inventory
  inventory.quantity -= data.quantity;
  if (inventory.quantity === 0) inventory.isAvailable = false;
  await inventory.save();

  return reservation;
};

export const getMyReservations = async (userId: string, role: string, page = 1, limit = 20) => {
  const skip = (Number(page) - 1) * Number(limit);
  let filter: any = {};

  if (role === 'patient') {
    filter.patientId = userId;
  } else if (role === 'pharmacy') {
    const pharmacy = await Pharmacy.findOne({ ownerId: userId });
    if (!pharmacy) throw new ApiError(404, 'NOT_FOUND', 'Pharmacy not found');
    filter.pharmacyId = pharmacy._id;
  } else {
    throw new ApiError(403, 'FORBIDDEN', 'Unauthorized role');
  }

  const [data, total] = await Promise.all([
    Reservation.find(filter)
      .populate(role === 'patient' ? 'pharmacyId medicineId' : 'patientId medicineId')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 }),
    Reservation.countDocuments(filter),
  ]);

  return { data, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } };
};

export const updateReservationStatus = async (
  id: string,
  userId: string,
  role: string,
  status: string,
  pharmacyNote?: string
) => {
  const reservation = await Reservation.findById(id);
  if (!reservation) throw new ApiError(404, 'NOT_FOUND', 'Reservation not found');

  // Verify ownership
  if (role === 'patient' && reservation.patientId.toString() !== userId) {
    throw new ApiError(403, 'FORBIDDEN', 'Unauthorized');
  } else if (role === 'pharmacy') {
    const pharmacy = await Pharmacy.findOne({ ownerId: userId });
    if (!pharmacy || reservation.pharmacyId.toString() !== pharmacy._id.toString()) {
      throw new ApiError(403, 'FORBIDDEN', 'Unauthorized');
    }
  }

  // Handle cancellations (restore inventory)
  if (status === 'cancelled' && ['pending', 'confirmed', 'ready'].includes(reservation.status)) {
    const inventory = await Inventory.findOne({ pharmacyId: reservation.pharmacyId, medicineId: reservation.medicineId });
    if (inventory) {
      inventory.quantity += reservation.quantity;
      inventory.isAvailable = true;
      await inventory.save();
    }
    reservation.cancelledAt = new Date();
    reservation.cancelledBy = role as any;
  }

  // Handle status updates
  if (status === 'confirmed') reservation.confirmedAt = new Date();
  if (status === 'picked_up') reservation.pickedUpAt = new Date();
  
  if (pharmacyNote && role === 'pharmacy') {
    reservation.pharmacyNote = pharmacyNote;
  }

  reservation.status = status as any;
  await reservation.save();

  return reservation;
};
