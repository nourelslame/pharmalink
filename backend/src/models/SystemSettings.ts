import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISystemSettings extends Document {
  _id: Types.ObjectId;
  maintenanceMode: boolean;
  registrationOpen: boolean;
  defaultTaxRate: number;
  reservationExpiryHours: number;
  lowStockDefaultThreshold: number;
  updatedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const systemSettingsSchema = new Schema<ISystemSettings>(
  {
    maintenanceMode: { type: Boolean, default: false },
    registrationOpen: { type: Boolean, default: true },
    defaultTaxRate: { type: Number, default: 0.19 },
    reservationExpiryHours: { type: Number, default: 24 },
    lowStockDefaultThreshold: { type: Number, default: 10 },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
);

export const SystemSettings = mongoose.model<ISystemSettings>('SystemSettings', systemSettingsSchema);
