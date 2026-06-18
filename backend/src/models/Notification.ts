import mongoose, { Schema, Document, Types } from 'mongoose';

export interface INotification extends Document {
  _id: Types.ObjectId;
  recipientId: Types.ObjectId;
  type: 'reservation_update' | 'order_update' | 'low_stock' | 'system' | 'approval';
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  data: Record<string, any>;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['reservation_update', 'order_update', 'low_stock', 'system', 'approval'],
      required: true,
    },
    title: { type: String, required: true },
    titleAr: { type: String, required: true },
    message: { type: String, required: true },
    messageAr: { type: String, required: true },
    data: { type: Schema.Types.Mixed, default: {} },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ recipientId: 1 });
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 }); // 90 days TTL

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
