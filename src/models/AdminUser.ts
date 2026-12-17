import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAdminUser extends Document {
  email: string;
  name: string;
  passwordHash: string;
  role: "superadmin" | "admin";
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["superadmin", "admin"], default: "superadmin" },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const AdminUser: Model<IAdminUser> =
  mongoose.models.AdminUser || mongoose.model<IAdminUser>("AdminUser", AdminUserSchema);
