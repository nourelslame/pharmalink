import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInventory extends Document {
  _id: Types.ObjectId;
  pharmacyId: Types.ObjectId;
  medicineId: Types.ObjectId;
  quantity: number;
  price: number;
  lowStockThreshold: number;
  expiryDate?: Date;
  batchNumber?: string;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const inventorySchema = new Schema<IInventory>(
  {
    pharmacyId: { type: Schema.Types.ObjectId, ref: 'Pharmacy', required: true },
    medicineId: { type: Schema.Types.ObjectId, ref: 'Medicine', required: true },
    quantity: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    expiryDate: { type: Date },
    batchNumber: { type: String },
    isAvailable: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

inventorySchema.index({ pharmacyId: 1, medicineId: 1 }, { unique: true });
inventorySchema.index({ pharmacyId: 1 });
inventorySchema.index({ isAvailable: 1 });

export const Inventory = mongoose.model<IInventory>('Inventory', inventorySchema);
