import mongoose, { Schema, Document } from 'mongoose'

export interface IWatchlistItem extends Document {
  userId: string
  ticker: string
  companyName: string
  addedAt: Date
}

const WatchlistSchema = new Schema<IWatchlistItem>(
  {
    userId: { type: String, required: true, index: true },
    ticker: { type: String, required: true, uppercase: true, trim: true },
    companyName: { type: String, required: true },
  },
  { timestamps: true }
)

WatchlistSchema.index({ userId: 1, ticker: 1 }, { unique: true })

export default mongoose.models.Watchlist || mongoose.model<IWatchlistItem>('Watchlist', WatchlistSchema)
