import mongoose from 'mongoose';

const guestUsageSchema = new mongoose.Schema({
  clientId: {
    type: String,
    required: true,
    unique: true
  },
  credits: {
    type: Number,
    default: 2
  },
  lastCreditDate: {
    type: String,
    default: () => new Date().toISOString().split('T')[0]
  },
  bonusClaimed: {
    type: Boolean,
    default: false
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const GuestUsage = mongoose.models.GuestUsage || mongoose.model('GuestUsage', guestUsageSchema);
export default GuestUsage;

