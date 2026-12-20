import mongoose, { Schema, type Document, type Model } from "mongoose";

export type InquiryType = "general" | "bulk-beans" | "machine-quote" | "support";
export type InquiryStatus = "new" | "in-progress" | "resolved";

export interface IInquiry extends Document {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  inquiryType: InquiryType;
  productId: string;
  productName: string;
  selectedWeight: string;
  selectedGrind: string;
  quantity: number;
  message: string;
  status: InquiryStatus;
  adminReply: string;
  repliedAt: Date | null;
  emailSentToTeam: boolean;
  autoReplySentToCustomer: boolean;
  emailPreviewHtml: string;
  createdAt: Date;
  updatedAt: Date;
}

const InquirySchema = new Schema<IInquiry>(
  {
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    customerPhone: { type: String, default: "", trim: true },
    companyName: { type: String, default: "", trim: true },
    inquiryType: {
      type: String,
      enum: ["general", "bulk-beans", "machine-quote", "support"],
      default: "general",
    },
    productId: { type: String, default: "" },
    productName: { type: String, default: "" },
    selectedWeight: { type: String, default: "" },
    selectedGrind: { type: String, default: "" },
    quantity: { type: Number, default: 1, min: 1 },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["new", "in-progress", "resolved"],
      default: "new",
      index: true,
    },
    adminReply: { type: String, default: "" },
    repliedAt: { type: Date, default: null },
    emailSentToTeam: { type: Boolean, default: false },
    autoReplySentToCustomer: { type: Boolean, default: false },
    emailPreviewHtml: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Inquiry: Model<IInquiry> =
  mongoose.models.Inquiry || mongoose.model<IInquiry>("Inquiry", InquirySchema);
