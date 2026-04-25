import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  googleId: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  phoneNumber?: string;
}

const UserSchema: Schema = new Schema({
  googleId: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  accessToken: { type: String, required: true },
  refreshToken: { type: String, required: true },
  phoneNumber: { type: String },
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);
