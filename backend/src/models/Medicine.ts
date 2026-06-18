import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IMedicine extends Document {
  _id: Types.ObjectId;
  name: string;
  nameFr: string;
  nameAr: string;
  genericName: string;
  description: string;
  descriptionAr: string;
  category: Types.ObjectId;
  manufacturer: string;
  countryOfOrigin: string;
  image?: string;
  dosageForms: ('tablet' | 'capsule' | 'syrup' | 'injection' | 'cream' | 'drops' | 'inhaler')[];
  strength: string;
  prescriptionRequired: boolean;
  barcode?: string;
  status: 'active' | 'discontinued';
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const medicineSchema = new Schema<IMedicine>(
  {
    name: { type: String, required: true },
    nameFr: { type: String, required: true },
    nameAr: { type: String, required: true },
    genericName: { type: String, required: true },
    description: { type: String, required: true },
    descriptionAr: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    manufacturer: { type: String, required: true },
    countryOfOrigin: { type: String, required: true },
    image: { type: String },
    dosageForms: [{
      type: String,
      enum: ['tablet', 'capsule', 'syrup', 'injection', 'cream', 'drops', 'inhaler'],
      required: true,
    }],
    strength: { type: String, required: true },
    prescriptionRequired: { type: Boolean, default: false },
    barcode: { type: String },
    status: { type: String, enum: ['active', 'discontinued'], default: 'active' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
);

medicineSchema.index({ name: 'text', nameFr: 'text', genericName: 'text' });
medicineSchema.index({ category: 1 });
medicineSchema.index({ status: 1 });

export const Medicine = mongoose.model<IMedicine>('Medicine', medicineSchema);
