import mongoose, { Schema } from 'mongoose';

export type ProjectId = 'christmas-1' | 'christmas-2' | 'christmas-3';
export type PurchaseStatus = 'pending' | 'paid';
export type DeliveryStatus = 'pending' | 'sending' | 'sent' | 'failed';

export type PurchaseDoc = {
  projectId: ProjectId;
  email: string;
  amount: number;
  currency: 'INR';
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: PurchaseStatus;
  accessTokenHash?: string;
  deliveryStatus: DeliveryStatus;
  deliveryStartedAt?: Date;
  deliverySentAt?: Date;
  deliveryError?: string;
  createdAt: Date;
  updatedAt: Date;
};

const PurchaseSchema = new Schema<PurchaseDoc>(
  {
    projectId: {
      type: String,
      enum: ['christmas-1', 'christmas-2', 'christmas-3'],
      required: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    amount: { type: Number, required: true, immutable: true },
    currency: { type: String, enum: ['INR'], required: true, immutable: true },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    status: { type: String, enum: ['pending', 'paid'], default: 'pending', index: true },
    accessTokenHash: { type: String, index: true, sparse: true },
    deliveryStatus: {
      type: String,
      enum: ['pending', 'sending', 'sent', 'failed'],
      default: 'pending',
      index: true,
    },
    deliveryStartedAt: { type: Date },
    deliverySentAt: { type: Date },
    deliveryError: { type: String, select: false },
  },
  { timestamps: true }
);

export const PurchaseModel =
  (mongoose.models.Purchase as mongoose.Model<PurchaseDoc>) ||
  mongoose.model<PurchaseDoc>('Purchase', PurchaseSchema);
