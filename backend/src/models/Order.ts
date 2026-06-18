import mongoose, { Schema, Document, Types } from 'mongoose';
import { IAddress } from './Supplier';

export interface IOrderItem {
  productId: Types.ObjectId;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface IOrderStatusEvent {
  status: 'pending' | 'accepted' | 'rejected' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  timestamp: Date;
  note?: string;
  changedBy: Types.ObjectId;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  orderNumber: string;
  pharmacyId: Types.ObjectId;
  supplierId: Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;
  tax: number;
  totalPrice: number;
  status: 'pending' | 'accepted' | 'rejected' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  deliveryAddress: IAddress;
  notes?: string;
  rejectionReason?: string;
  invoiceUrl?: string;
  statusHistory: IOrderStatusEvent[];
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    pharmacyId: { type: Schema.Types.ObjectId, ref: 'Pharmacy', required: true },
    supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Medicine', required: true },
        productName: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true },
        totalPrice: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    deliveryAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      wilaya: { type: String, required: true },
      postalCode: { type: String, required: true },
    },
    notes: { type: String },
    rejectionReason: { type: String },
    invoiceUrl: { type: String },
    statusHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String },
        changedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      },
    ],
    estimatedDelivery: { type: Date },
    deliveredAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ pharmacyId: 1 });
orderSchema.index({ supplierId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderNumber: 1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
