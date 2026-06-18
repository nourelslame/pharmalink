import cron from 'node-cron';
import { Inventory } from '../models/Inventory';
import { Pharmacy } from '../models/Pharmacy';
import { createNotification } from '../services/notifications.service';
import { logger } from '../utils/logger';

// Run every day at 8:00 AM
cron.schedule('0 8 * * *', async () => {
  try {
    const lowStockItems = await Inventory.find({
      $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
      isAvailable: true
    }).populate('medicineId');

    if (lowStockItems.length === 0) return;

    // Group by pharmacy
    const byPharmacy: Record<string, typeof lowStockItems> = {};
    for (const item of lowStockItems) {
      const pid = item.pharmacyId.toString();
      if (!byPharmacy[pid]) byPharmacy[pid] = [];
      byPharmacy[pid].push(item);
    }

    for (const [pharmacyId, items] of Object.entries(byPharmacy)) {
      const pharmacy = await Pharmacy.findById(pharmacyId);
      if (!pharmacy) continue;

      await createNotification({
        recipientId: pharmacy.ownerId,
        type: 'low_stock',
        title: 'Low Stock Alert',
        titleAr: 'تنبيه بنقص المخزون',
        message: `You have ${items.length} items running low on stock.`,
        messageAr: `لديك ${items.length} عناصر تقترب من النفاد من المخزون.`,
        data: { pharmacyId, itemCount: items.length }
      });
    }

    logger.info(`Sent low stock alerts to ${Object.keys(byPharmacy).length} pharmacies`);
  } catch (error) {
    logger.error('Error in low stock job:', error);
  }
});
