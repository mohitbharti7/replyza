import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    sender: { type: String, enum: ['them', 'you'], default: 'them' },
    text: { type: String, default: '' }
  },
  { _id: false }
);

const replyOptionSchema = new mongoose.Schema(
  {
    text: { type: String, default: '' },
    tag: { type: String, default: '' },
    meaning: { type: String, default: '' },
    isBestPick: { type: Boolean, default: false },
    isAiGenerated: { type: Boolean, default: true }
  },
  { _id: false }
);

const chatTabSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, default: 'Chat' },
    personaTag: { type: String, default: 'Personal' },
    tone: { type: String, default: 'flirty' },
    regionalVibe: { type: String, default: 'delhi' },
    language: { type: String, default: 'hi_latn' },
    textStyle: { type: String, default: 'natural_slang' },
    receivedMessage: { type: String, default: '' },
    userIntent: { type: String, default: '' },
    inputMode: { type: String, default: 'text' },
    detectedContext: { type: mongoose.Schema.Types.Mixed, default: null },
    conversationHistory: { type: [chatMessageSchema], default: [] },
    selectedSentReply: { type: String, default: '' },
    isContinuingChat: { type: Boolean, default: false },
    nextIncomingMessage: { type: String, default: '' },
    nextUserIntent: { type: String, default: '' },
    smartReplies: { type: [replyOptionSchema], default: [] },
    psychologyInsight: { type: mongoose.Schema.Types.Mixed, default: null },
    hasGenerated: { type: Boolean, default: false }
  },
  { _id: false }
);

const workspaceStateSchema = new mongoose.Schema({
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
  activeChatId: {
    type: String,
    default: 'chat_crush'
  },
  chats: {
    type: [chatTabSchema],
    default: []
  },
  lastPsychologyState: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  lastOpenerState: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const WorkspaceState =
  mongoose.models.WorkspaceState || mongoose.model('WorkspaceState', workspaceStateSchema);

export default WorkspaceState;
