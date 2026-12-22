import mongoose from 'mongoose';

const savedReplySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  clientId: {
    type: String,
    default: null,
    index: true
  },
  text: {
    type: String,
    required: true,
    trim: true
  },
  tag: {
    type: String,
    default: 'Smart Reply'
  },
  incomingMessage: {
    type: String,
    default: ''
  },
  tone: {
    type: String,
    default: 'flirty'
  },
  regionalVibe: {
    type: String,
    default: 'all_india'
  },
  language: {
    type: String,
    default: 'hi_latn'
  },
  personName: {
    type: String,
    default: 'General'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const SavedReply = mongoose.models.SavedReply || mongoose.model('SavedReply', savedReplySchema);
export default SavedReply;

