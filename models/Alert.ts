import mongoose, { Schema, Document } from 'mongoose'

export interface IAlert extends Document {
  userId: string
  ticker: string
  companyName: string
  alertType: 'price' | 'volume'
  condition: 'above' | 'below'
  targetValue: number
  frequency: 'once' | 'always'
  active: boolean
  triggered: boolean
  triggeredAt?: Date
  createdAt: Date
}

const AlertSchema = new Schema<IAlert>(
  {
    userId: { type: String, required: true, index: true },
    ticker: { type: String, required: true, uppercase: true },
    companyName: { type: String, required: true },
    alertType: { type: String, enum: ['price', 'volume'], required: true },
    condition: { type: String, enum: ['above', 'below'], required: true },
    targetValue: { type: Number, required: true },
    frequency: { type: String, enum: ['once', 'always'], default: 'once' },
    active: { type: Boolean, default: true },
    triggered: { type: Boolean, default: false },
    triggeredAt: { type: Date },
  },
  { timestamps: true }
)

export default mongoose.models.Alert || mongoose.model<IAlert>('Alert', AlertSchema)
