import mongoose, { Schema, Document } from 'mongoose';

export interface IUrl extends Document {
  shortCode: string;
  originalUrl: string;
  clicks: number;
  createdAt: Date;
}

const UrlSchema: Schema = new Schema({
  shortCode: { type: String, required: true, unique: true, index: true },
  originalUrl: { type: String, required: true },
  clicks: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Url', UrlSchema);