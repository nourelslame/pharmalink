import mongoose, { Schema, Document, Types } from 'mongoose';
import { AlgerianWilaya } from './Pharmacy';

export interface IAddress {
  street: string;
  city: string;
  wilaya: AlgerianWilaya;
  postalCode: string;
}

export interface ISupplier extends Document {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId;
  companyName: string;
  registrationNumber: string;
  address: IAddress;
  phone: string;
  email: string;
  status: 'pending' | 'active' | 'suspended';
  categories: string[];
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const supplierSchema = new Schema<ISupplier>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: true },
    registrationNumber: { type: String, required: true, unique: true },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      wilaya: { type: String, required: true },
      postalCode: { type: String, required: true },
    },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    status: { type: String, enum: ['pending', 'active', 'suspended'], default: 'pending' },
    categories: [{ type: String }],
    rejectionReason: { type: String },
  },
  {
    timestamps: true,
  }
);

export const Supplier = mongoose.model<ISupplier>('Supplier', supplierSchema);
