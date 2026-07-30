import mongoose, { Schema, Document } from "mongoose";

export interface IBoutique extends Document {
  name: string;
  owner: mongoose.Types.ObjectId;
  tailorType?: "gents" | "ladies" | "both";
  shopPhoto?: string;
  dailyOrderLimit: number;
  gstNumber?: string;
  taxRate?: number;
  address?: string;
  phone?: string;
  outfitTemplatesInitialized?: boolean;
  createdAt: Date;
}

const boutiqueSchema = new Schema<IBoutique>(
  {
    name: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tailorType: {
      type: String,
      enum: ["gents", "ladies", "both"],
    },
    shopPhoto: String,
    dailyOrderLimit: {
      type: Number,
      default: 15,
    },
    gstNumber: String,
    taxRate: { type: Number, default: 0, min: 0, max: 100 },
    address: String,
    phone: String,
    outfitTemplatesInitialized: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<IBoutique>("Boutique", boutiqueSchema);
