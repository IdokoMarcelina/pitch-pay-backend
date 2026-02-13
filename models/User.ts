import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  wallet: string;
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  wallet: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>('User', UserSchema);
