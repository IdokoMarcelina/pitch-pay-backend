import mongoose, { Schema, Document } from 'mongoose';

export interface IInterestRequest extends Document {
    pitchId: mongoose.Types.ObjectId;
    investor: string;
    message: string;
    createdAt: Date;
}

const InterestRequestSchema: Schema = new Schema({
    pitchId: { type: Schema.Types.ObjectId, ref: 'Pitch', required: true },
    investor: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IInterestRequest>('InterestRequest', InterestRequestSchema);
