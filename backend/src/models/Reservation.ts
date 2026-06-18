import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IReservation extends Document {
  _id: Types.ObjectId;
  reservationCode: string;
  patientId: Types.ObjectId;
  pharmacyId: Types.ObjectId;
  medicineId: Types.ObjectId;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'ready' | 'picked_up' | 'cancelled' | 'expired';
  notes?: string;
  pharmacyNote?: string;
  expiresAt: Date;
  confirmedAt?: Date;
  pickedUpAt?: Date;
  cancelledAt?: Date;
  cancelledBy?: 'patient' | 'pharmacy' | 'system';
  createdAt: Date;
  updatedAt: Date;
}

const reservationSchema = new Schema<IReservation>(
  {
    reservationCode: { type: String, required: true, unique: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    pharmacyId: { type: Schema.Types.ObjectId, ref: 'Pharmacy', required: true },
    medicineId: { type: Schema.Types.ObjectId, ref: 'Medicine', required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'ready', 'picked_up', 'cancelled', 'expired'],
      default: 'pending',
    },
    notes: { type: String },
    pharmacyNote: { type: String },
    expiresAt: { type: Date, required: true },
    confirmedAt: { type: Date },
    pickedUpAt: { type: Date },
    cancelledAt: { type: Date },
    cancelledBy: { type: String, enum: ['patient', 'pharmacy', 'system'] },
  },
  {
    timestamps: true,
  }
);

reservationSchema.index({ patientId: 1 });
reservationSchema.index({ pharmacyId: 1 });
reservationSchema.index({ status: 1 });
reservationSchema.index({ createdAt: -1 });

export const Reservation = mongoose.model<IReservation>('Reservation', reservationSchema);
