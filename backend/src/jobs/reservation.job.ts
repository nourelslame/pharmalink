import cron from 'node-cron';
import { Reservation } from '../models/Reservation';
import { Inventory } from '../models/Inventory';
import { createNotification } from '../services/notifications.service';
import { logger } from '../utils/logger';

// Run every hour
cron.schedule('0 * * * *', async () => {
  try {
    const now = new Date();
    
    // Find all pending/confirmed reservations that have expired
    const expiredReservations = await Reservation.find({
      status: { $in: ['pending', 'confirmed', 'ready'] },
      expiresAt: { $lt: now }
    });

    if (expiredReservations.length === 0) return;

    for (const res of expiredReservations) {
      res.status = 'expired';
      res.cancelledAt = now;
      res.cancelledBy = 'system';
      
      // Restore inventory
      const inventory = await Inventory.findOne({
        pharmacyId: res.pharmacyId,
        medicineId: res.medicineId
      });

      if (inventory) {
        inventory.quantity += res.quantity;
        inventory.isAvailable = true;
        await inventory.save();
      }

      await res.save();

      // Notify Patient
      await createNotification({
        recipientId: res.patientId,
        type: 'reservation_update',
        title: 'Reservation Expired',
        titleAr: 'انتهت صلاحية الحجز',
        message: `Your reservation ${res.reservationCode} has expired.`,
        messageAr: `لقد انتهت صلاحية حجزك ${res.reservationCode}.`,
        data: { reservationId: res._id }
      });
    }

    logger.info(`Processed ${expiredReservations.length} expired reservations`);
  } catch (error) {
    logger.error('Error in reservation expiry job:', error);
  }
});
