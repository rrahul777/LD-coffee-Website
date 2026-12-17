import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IExchangeRate extends Document {
  key: string;
  base: "NPR";
  nprPerUnit: {
    NPR: number;
    USD: number;
    EUR: number;
    INR: number;
  };
  manualOverrides: {
    USD: number | null;
    EUR: number | null;
    INR: number | null;
  };
  source: string;
  lastSyncedAt: Date;
  nextSyncAt: Date;
}

const ExchangeRateSchema = new Schema<IExchangeRate>(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    base: { type: String, default: "NPR" },
    nprPerUnit: {
      NPR: { type: Number, default: 1 },
      USD: { type: Number, default: 135.5 },
      EUR: { type: Number, default: 143.2 },
      INR: { type: Number, default: 1.6 },
    },
    manualOverrides: {
      USD: { type: Number, default: null },
      EUR: { type: Number, default: null },
      INR: { type: Number, default: null },
    },
    source: { type: String, default: "fallback" },
    lastSyncedAt: { type: Date, default: Date.now },
    nextSyncAt: { type: Date, default: () => new Date(Date.now() + 6 * 3600 * 1000) },
  },
  { timestamps: true }
);

export const ExchangeRate: Model<IExchangeRate> =
  mongoose.models.ExchangeRate ||
  mongoose.model<IExchangeRate>("ExchangeRate", ExchangeRateSchema);
