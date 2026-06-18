import mongoose, { Schema, Document, Types } from 'mongoose';

export type AlgerianWilaya = string;

export interface IPharmacy extends Document {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId;
  pharmacyName: string;
  licenseNumber: string;
  address: {
    street: string;
    city: string;
    wilaya: AlgerianWilaya;
    postalCode: string;
  };
  location: {
    type: 'Point';
    coordinates: [number, number];
  };
  phone: string;
  email: string;
  openingHours: {
    [day in 'saturday' | 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday']: {
      open: string;
      close: string;
      closed: boolean;
    };
  };
  status: 'pending' | 'active' | 'suspended' | 'rejected';
  rejectionReason?: string;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const pharmacySchema = new Schema<IPharmacy>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    pharmacyName: { type: String, required: true },
    licenseNumber: { type: String, required: true, unique: true },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      wilaya: { type: String, required: true },
      postalCode: { type: String, required: true },
    },
    location: {
      type: { type: String, enum: ['Point'], required: true, default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    openingHours: {
      saturday: { open: { type: String }, close: { type: String }, closed: { type: Boolean, default: false } },
      sunday: { open: { type: String }, close: { type: String }, closed: { type: Boolean, default: false } },
      monday: { open: { type: String }, close: { type: String }, closed: { type: Boolean, default: false } },
      tuesday: { open: { type: String }, close: { type: String }, closed: { type: Boolean, default: false } },
      wednesday: { open: { type: String }, close: { type: String }, closed: { type: Boolean, default: false } },
      thursday: { open: { type: String }, close: { type: String }, closed: { type: Boolean, default: false } },
      friday: { open: { type: String }, close: { type: String }, closed: { type: Boolean, default: true } },
    },
    status: { type: String, enum: ['pending', 'active', 'suspended', 'rejected'], default: 'pending' },
    rejectionReason: { type: String },
    verifiedAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

pharmacySchema.index({ location: '2dsphere' });
pharmacySchema.index({ status: 1 });
pharmacySchema.index({ 'address.wilaya': 1 });

export const Pharmacy = mongoose.model<IPharmacy>('Pharmacy', pharmacySchema);
