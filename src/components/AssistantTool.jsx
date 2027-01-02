import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Globe,
  RotateCcw,
  MessageSquare,
  MapPin,
  Zap,
  Flame,
  Info,
  Camera,
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  X,
  Plus,
  Pencil,
  Users,
  Bookmark,
  Star,
  Sliders,
  Smile,
  HelpCircle,
  Lightbulb,
  CheckCircle2,
  MessageCircle,
  Send,
  Share2,
  HeartHandshake,
  Brain,
  ShieldCheck,
  EyeOff
} from 'lucide-react';
import IcebreakerGenerator from './IcebreakerGenerator';
import VoiceMicButton from './VoiceMicButton';
import StoryCardModal from './StoryCardModal';
import {
  analyzeIncomingAndGenerateReplies,
  detectLanguage,
  SUPPORTED_REPLY_LANGUAGES,
  SUPPORTED_REGIONAL_VIBES,
  SUPPORTED_TEXT_STYLES
} from '../services/messageService';
import {
  fetchSmartReplies,
  fetchRepliesFromScreenshot,
  checkBackendStatus,
  fetchSavedRepliesApi,
  saveReplyToHistoryApi,
  deleteSavedReplyApi,
  explainIncomingMessageApi,
  tweakReplyApi,
  analyzePsychologyApi,
  fetchWorkspaceApi,
  saveWorkspaceChatsApi,
  clearWorkspaceApi
} from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const INLINE_USER_FEELINGS = [
  { id: 'chill', label: '😎 Chill' },
  { id: 'confused', label: '😵 Confused' },
  { id: 'hurt', label: '😔 Hurt / Ignored' },
  { id: 'nervous', label: '😬 Nervous' },
  { id: 'excited', label: '💖 Excited' },
  { id: 'boundary', label: '🛡️ Boundary' }
];

const REPLY_INSTANT_DEMOS = [
  {
    id: 'reply_demo_crush',
    chipLabel: '💘 Crush: "Hmm dekh ke batati hu"',
    receivedMessage: 'Hmm dekh ke batati hu',
    userIntent: 'Bina desperate lage light aur charming reply dena hai',
    tone: 'funny',
    language: 'hi_latn',
    userFeeling: 'confused',
    psychologyInsight: {
      moodTag: 'Testing / Unsure 🟡',
      interestScore: 54,
      effortBalance: 'Aap Zyada Try Kar Rahe Ho',
      signalFlag: 'Alert: Seedha haan nahi bola — chill rehkar pressure hatao',
      whatTheyThink: 'Wo abhi pakka mood me nahi hain ya dekh rahi hain ki aap kitna desperate react karte ho.',
      feelingNote: 'Confuse mat ho — agar aap chill aur playful rahoge toh unka interest khud badhega.',
      suggestedMove: 'Peeche mat pado; ek light teasing line bhej kar ball unke court me daal do.',
      whatToSayNext: [
        'Halka mazak karke pressure hata do',
        'Apna schedule busy/chill dikhao',
        'Unko aaram se decide karne ka time do'
      ],
      bestPickIndex: 0
    },
    replies: [
      {
        tag: 'Playful & Chill',
        isBestPick: true,
        text: 'Theek hai madam, zyada mat sochna warna plan ka slot full ho jayega 😉',
        meaning: 'Matlab: Confident aur fun tareeke se dikha rahe ho ki aap wait karne ke liye desperate nahi ho.'
      },
      {
        tag: 'Teasing',
        isBestPick: false,
        text: 'Arre decision lene ke liye committee baithani padegi kya? 😂 Aaram se bata dena.',
        meaning: 'Matlab: Light humor se mood halka kar rahe ho.'
      },
      {
        tag: 'Unbothered Cool',
        isBestPick: false,
        text: 'Sorted hai, jab confirm ho bata dena — tab tak main apna weekend dekh leta hu ✨',
        meaning: 'Matlab: Respectful space de rahe ho aur apni value maintain kar rahe ho.'
      }
    ]
  },
  {
    id: 'reply_demo_manager',
    chipLabel: '💼 Manager: "Can we connect at 8 PM?"',
    receivedMessage: 'Can we connect on a quick call at 8 PM today?',
    userIntent: '8 baje family dinner hai, kal subah 10 baje call shift karni hai politely',
    tone: 'professional',
    language: 'en',
    userFeeling: 'boundary',
    psychologyInsight: {
      moodTag: 'Task-Focused 💼',
      interestScore: 76,
      effortBalance: 'Work Coordination',
      signalFlag: 'Green Flag: Short quick check-in — clear alternative time kaam karega',
      whatTheyThink: 'Unhe bas aaj ka topic close karna hai, unhe nahi pata ki aapka evening engagement hai.',
      feelingNote: 'Guilt feel karne ki zaroorat nahi — polite alternative time dene se professionalism badhta hai.',
      suggestedMove: 'Seedha subah ka exact slot offer karo aur urgency check kar lo.',
      whatToSayNext: [
        'Tomorrow 10 AM ka clear slot offer karo',
        'Urgent ho toh short message puch lo',
        'Polite aur firm boundary rakho'
      ],
      bestPickIndex: 0
    },
    replies: [
      {
        tag: 'Polite Boundary',
        isBestPick: true,
        text: 'I have a prior family commitment at 8 PM today. Can we connect first thing tomorrow at 10 AM, or feel free to drop the key points here if it is urgent?',
        meaning: 'Matlab: Aaj shaam ka polite mana karke kal subah 10 AM aur text option dono de diye.'
      },
      {
        tag: 'Crisp & Solution-First',
        isBestPick: false,
        text: 'Won’t be available for a call at 8 PM tonight — happy to jump on at 10 AM tomorrow morning. Let me know if that works!',
        meaning: 'Matlab: Seedha aur confident corporate boundary.'
      },
      {
        tag: 'Reassuring',
        isBestPick: false,
        text: 'Stepping away for a family dinner around 8 PM, so I might miss the call. Would tomorrow 10 AM work to align on this?',
        meaning: 'Matlab: Warm aur respectful reason ke saath reschedule.'
      }
    ]
  },
  {
    id: 'reply_demo_friend',
    chipLabel: '🔥 Friend: "Tu toh bada busy aadmi hai"',
    receivedMessage: 'Waah bhai, tu toh bada busy aadmi ho gaya hai aaj kal',
    userIntent: 'Mazak me roast karke weekend milne ka plan banana hai',
    tone: 'roast',
    language: 'hi_latn',
    userFeeling: 'chill',
    psychologyInsight: {
      moodTag: 'Playful Complaint 😄',
      interestScore: 82,
      effortBalance: 'Warm Friendship',
      signalFlag: 'Green Flag: Dost miss kar raha hai — bas thoda roast kar raha hai',
      whatTheyThink: 'Wo sach me gussa nahi hai, bas chahta hai ki aap pehle ki tarah baat ya meetup plan karo.',
      feelingNote: 'Aaram se enjoy karo — iska jawab jitna witty hoga utna maza aayega.',
      suggestedMove: 'Usko wapas halka roast karke seedha meetup ka time puch lo.',
      whatToSayNext: [
        'Funny comeback dekar chai/meetup pucho',
        'Uske khud ke busy hone par taunt maaro',
        'Weekend ka plan lock karo'
      ],
      bestPickIndex: 0
    },
    replies: [
      {
        tag: 'Desi Roast 🔥',
        isBestPick: true,
        text: 'Haan bhai, Ambani ke baad mera hi schedule tight chal raha hai 😂 Bata kab milna hai?',
        meaning: 'Matlab: Mazaak me roast accept karke seedha milne ki baat chhed di.'
      },
      {
        tag: 'Reverse Uno',
        isBestPick: false,
        text: 'Khud 3 din baad reply karta hai aur mujhe busy bol raha hai? Chai pilane aa is weekend 😜',
        meaning: 'Matlab: Uski hi taang kheench kar weekend meetup fix kar rahe ho.'
      },
      {
        tag: 'Chill Banter',
        isBestPick: false,
        text: 'Appointment le le phir, Friday shaam ka ek slot khali kar deta hu tere liye 😎🔥',
        meaning: 'Matlab: Dostana swag ke saath Friday plan suggest kiya.'
      }
    ]
  }
];

const DEFAULT_CHATS = [
  {
    id: 'chat_crush',
    name: 'Sarah (Crush)',
    personaTag: 'Crush / Dating',
    tone: '',
    regionalVibe: 'all_india',
    language: 'hi_latn',
    textStyle: 'clean',
    receivedMessage: '',
    userIntent: '',
    inputMode: 'text',
    screenshotImage: null,
    screenshotMime: 'image/png',
    detectedContext: null,
    conversationHistory: [],
    selectedSentReply: '',
    isContinuingChat: false,
    nextIncomingMessage: '',
    nextUserIntent: '',
    smartReplies: [],
    psychologyInsight: null,
    hasGenerated: false
  },
  {
    id: 'chat_work',
    name: 'Manager / Client',
    personaTag: 'Office / Work',
    tone: '',
    regionalVibe: 'all_india',
    language: 'en',
    textStyle: 'clean',
    receivedMessage: '',
    userIntent: '',
    inputMode: 'text',
    screenshotImage: null,
    screenshotMime: 'image/png',
    detectedContext: null,
    conversationHistory: [],
    selectedSentReply: '',
    isContinuingChat: false,
    nextIncomingMessage: '',
    nextUserIntent: '',
    smartReplies: [],
    psychologyInsight: null,
    hasGenerated: false
  },
  {
    id: 'chat_friend',
    name: 'Alex (Friend)',
    personaTag: 'Friend',
    tone: '',
    regionalVibe: 'all_india',
    language: 'hi_latn',
    textStyle: 'clean',
    receivedMessage: '',
    userIntent: '',
    inputMode: 'text',
    screenshotImage: null,
    screenshotMime: 'image/png',
    detectedContext: null,
    conversationHistory: [],
    selectedSentReply: '',
    isContinuingChat: false,
    nextIncomingMessage: '',
    nextUserIntent: '',
    smartReplies: [],
    psychologyInsight: null,
    hasGenerated: false
  },
  {
    id: 'chat_kalesh',
    name: 'Roast / Stand 🔥',
    personaTag: 'Bold Comeback',
    tone: '',
    regionalVibe: 'all_india',
    language: 'hi_latn',
    textStyle: 'clean',
    receivedMessage: '',
    userIntent: '',
    inputMode: 'text',
    screenshotImage: null,
    screenshotMime: 'image/png',
    detectedContext: null,
    conversationHistory: [],
    selectedSentReply: '',
    isContinuingChat: false,
    nextIncomingMessage: '',
    nextUserIntent: '',
    smartReplies: [],
    psychologyInsight: null,
    hasGenerated: false
  }
];

function getToneEmoji(tone) {
  switch (tone) {
    case 'feeling':
    case 'flirty': return '❤️';
    case 'logic': return '🧠';
    case 'professional': return '💼';
    case 'friendly': return '🤝';
    case 'funny': return '😂';
    case 'roast':
    case 'kalesh': return '🔥';
    default: return '💬';
  }
}

export default function AssistantTool({ onCopied }) {
  const { user, openLimitModal, refreshCreditsFromBackend } = useAuth?.() || {};

  // Multi-Chat Tabs state (Loaded & persisted strictly in Backend Database — no browser chat storage)
  const [chats, setChats] = useState(DEFAULT_CHATS);
  const [activeChatId, setActiveChatId] = useState('chat_crush');
  const chatsRef = useRef(DEFAULT_CHATS);
  const activeChatIdRef = useRef('chat_crush');
  const workspaceReadyRef = useRef(false);

  const updateChatsState = (nextChats, nextActiveId = activeChatIdRef.current) => {
    chatsRef.current = nextChats;
    setChats(nextChats);
    if (nextActiveId !== undefined && nextActiveId !== null) {
      activeChatIdRef.current = nextActiveId;
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId) || chats[0] || DEFAULT_CHATS[0];

  const [editingChatId, setEditingChatId] = useState(null);
  const [editingNameValue, setEditingNameValue] = useState('');

  // Per-Person fields initialized from activeChat
  const [receivedMessage, setReceivedMessage] = useState(activeChat.receivedMessage || '');
  const [userIntent, setUserIntent] = useState(activeChat.userIntent || '');
  const [outputLang, setOutputLang] = useState(activeChat.language || 'hi_latn');
  const [userSelectedLangManually, setUserSelectedLangManually] = useState(false);
  const [detectedInputLang, setDetectedInputLang] = useState(activeChat.language || 'hi_latn');
  const [regionalVibe, setRegionalVibe] = useState(activeChat.regionalVibe || 'delhi');
  const [textStyle, setTextStyle] = useState(activeChat.textStyle || 'natural_slang');
  const [replyVibe, setReplyVibe] = useState(activeChat.tone || '');
  const [userFeeling, setUserFeeling] = useState('chill');
  const [readingMindChatId, setReadingMindChatId] = useState(null);
  const [basisError, setBasisError] = useState(false);

  // Generation & Results state
  const [hasGenerated, setHasGenerated] = useState(Boolean(activeChat.hasGenerated));
  const [generatingChatId, setGeneratingChatId] = useState(null);
  const [smartReplies, setSmartReplies] = useState(activeChat.smartReplies || []);
  const [psychologyInsight, setPsychologyInsight] = useState(activeChat.psychologyInsight || null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [variationOffset, setVariationOffset] = useState(0);
  const [backendStatus, setBackendStatus] = useState({ checked: false, online: false, geminiConfigured: false });

  // Multi-turn conversation progression state
  const [conversationHistory, setConversationHistory] = useState(activeChat.conversationHistory || []);
  const [selectedSentReply, setSelectedSentReply] = useState(activeChat.selectedSentReply || '');
  const [isContinuingChat, setIsContinuingChat] = useState(Boolean(activeChat.isContinuingChat));
  const [nextIncomingMessage, setNextIncomingMessage] = useState(activeChat.nextIncomingMessage || '');
  const [nextUserIntent, setNextUserIntent] = useState(activeChat.nextUserIntent || '');

  // Screenshot / Image-to-Reply mode state
  const [inputMode, setInputMode] = useState(activeChat.inputMode || 'text');
  const [screenshotImage, setScreenshotImage] = useState(activeChat.screenshotImage || null);
  const [screenshotMime, setScreenshotMime] = useState(activeChat.screenshotMime || 'image/png');
  const [detectedContext, setDetectedContext] = useState(activeChat.detectedContext || null);
  const fileInputRef = useRef(null);

  // Saved Replies Collection (MongoDB Atlas)
  const [savedRepliesList, setSavedRepliesList] = useState([]);
  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
  const [savingText, setSavingText] = useState(null);
  const [savedCopiedId, setSavedCopiedId] = useState(null);

  // Message Decoder & Breakdown state (English understanding assistant)
  const [decodedExplanation, setDecodedExplanation] = useState(null);
  const [decodingChatId, setDecodingChatId] = useState(null);

  const isGenerating = generatingChatId === activeChatId;
  const isReadingMind = readingMindChatId === activeChatId;
  const isDecoding = decodingChatId === activeChatId;

  // 1-Tap Reply Tweaks & Shareable Story Card state
  const [tweakingState, setTweakingState] = useState({});
  const [storyCardData, setStoryCardData] = useState(null);

  // Clean Beginner-Friendly Collapsible Controls
  const [showChatsBar, setShowChatsBar] = useState(false);
  const [showAdvancedStyle, setShowAdvancedStyle] = useState(false);
  const [privateMode, setPrivateMode] = useState(false);
  const privateModeRef = useRef(false);
  const [clearingHistory, setClearingHistory] = useState(false);

  // Top Feature Mode Switcher: Default to 'opener' (Start First DM) on initial website visit unless #chat/#kalesh/share target is active
  const [featureMode, setFeatureMode] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const hash = window.location.hash;
        const params = new URLSearchParams(window.location.search);
        if (hash === '#kalesh' || hash === '#chat' || hash === '#psychology' || params.get('shared') === '1' || params.get('text') || params.get('title')) {
          return 'chat';
        }
      }
    } catch { /* ignore */ }
    return 'opener';
  });

  // Listen to hash changes in URL (#kalesh, #opener, #chat)
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === '#kalesh') {
        setFeatureMode('chat');
        setReplyVibe('roast');
      } else if (window.location.hash === '#opener') {
        setFeatureMode('opener');
      } else if (window.location.hash === '#chat' || window.location.hash === '#psychology') {
        setFeatureMode('chat');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Handle incoming text or screenshot shared via Android PWA Web Share Target
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedTextParam = params.get('text') || params.get('title');
    const isSwShare = params.get('shared') === '1';

    if (!isSwShare && !sharedTextParam) return;

    const cleanUrl = () => {
      try {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      } catch { /* ignore */ }
    };

    if (sharedTextParam && !isSwShare) {
      setFeatureMode('chat');
      setInputMode('text');
      setReceivedMessage(sharedTextParam);
      if (onCopied) onCopied('Shared message loaded! Tap Generate for replies ✨');
      cleanUrl();
      return;
    }

    (async () => {
      try {
        const res = await fetch('/_shared-payload.json', { cache: 'no-store' });
        if (!res.ok) return;
        const payload = await res.json();

        setFeatureMode('chat');
        setIsContinuingChat(false);

        if (payload.hasImage) {
          const imgRes = await fetch('/_shared-image', { cache: 'no-store' });
          if (imgRes.ok) {
            const blob = await imgRes.blob();
            const reader = new FileReader();
            reader.onload = (ev) => {
              setInputMode('screenshot');
              setScreenshotImage(ev.target.result);
              setScreenshotMime(payload.imageType || blob.type || 'image/png');
              setDetectedContext(null);
              if (payload.text) setUserIntent(payload.text);
              if (onCopied) onCopied('Screenshot loaded from Share menu! Tap Analyze 📸');
            };
            reader.readAsDataURL(blob);
          }
        } else if (payload.text) {
          setInputMode('text');
          setReceivedMessage(payload.text);
          if (onCopied) onCopied('Shared message loaded! Tap Generate for replies ✨');
        }
      } catch (err) {
        console.warn('Could not read shared payload:', err);
      } finally {
        cleanUrl();
      }
    })();
  }, []);

  // Create or update an isolated First DM chat thread by ID (never leaks into any other person's chat)
  const handleUpsertFirstDmChat = ({
    chatId = null,
    personName = '',
    tone = '',
    language = 'hi_latn',
    userFeeling = 'chill',
    userIntent = '',
    smartReplies = [],
    psychologyInsight = null,
    contextTitle = ''
  }) => {
    const baseChats = Array.isArray(chatsRef.current) && chatsRef.current.length > 0 ? chatsRef.current : chats;
    const cleanPerson = personName.trim().slice(0, 32);
    const matchedByName = !chatId && cleanPerson
      ? baseChats.find(c => c.personaTag === 'First DM' && (c.name || '').trim().toLowerCase() === cleanPerson.toLowerCase())
      : null;
    const targetId = chatId || matchedByName?.id || ('chat_dm_' + Date.now());
    const cleanCtx = contextTitle.replace(/\s+/g, ' ').trim();
    const fallbackName = cleanCtx
      ? `First DM: ${cleanCtx.slice(0, 18)}${cleanCtx.length > 18 ? '…' : ''}`
      : `First DM ${baseChats.length + 1}`;
    const resolvedName = cleanPerson || fallbackName;

    const existing = baseChats.find(c => c.id === targetId);
    const currentActiveId = activeChatIdRef.current || activeChatId;

    const updatedChats = existing
      ? baseChats.map(c => c.id === targetId ? {
          ...c,
          name: cleanPerson || c.name || resolvedName,
          tone: tone || c.tone || '',
          language: language || c.language || 'hi_latn',
          userFeeling: userFeeling || c.userFeeling || 'chill',
          userIntent: typeof userIntent === 'string' ? userIntent : c.userIntent,
          smartReplies: Array.isArray(smartReplies) && smartReplies.length > 0 ? [...smartReplies] : (c.smartReplies || []),
          psychologyInsight: psychologyInsight || c.psychologyInsight || null,
          hasGenerated: Boolean((Array.isArray(smartReplies) && smartReplies.length > 0) || c.hasGenerated)
        } : c)
      : [
          ...baseChats,
          {
            id: targetId,
            name: resolvedName,
            personaTag: 'First DM',
            tone: tone || '',
            regionalVibe: 'all_india',
            language: language || 'hi_latn',
            textStyle: 'clean',
            userFeeling: userFeeling || 'chill',
            receivedMessage: '',
            userIntent: userIntent || '',
            inputMode: 'text',
            screenshotImage: null,
            screenshotMime: 'image/png',
            detectedContext: null,
            conversationHistory: [],
            selectedSentReply: '',
            isContinuingChat: false,
            nextIncomingMessage: '',
            nextUserIntent: '',
            smartReplies: Array.isArray(smartReplies) ? [...smartReplies] : [],
            psychologyInsight: psychologyInsight || null,
            hasGenerated: Boolean(Array.isArray(smartReplies) && smartReplies.length > 0)
          }
        ];

    updateChatsState(updatedChats, currentActiveId);

    if (workspaceReadyRef.current && !privateModeRef.current) {
      saveWorkspaceChatsApi({ activeChatId: currentActiveId, chats: updatedChats });
    }

    return targetId;
  };

  // Carry any First DM opener or Mind Reader reply seamlessly into ongoing Chat Flow so user can maintain the conversation
  const handleContinueInChatFromTool = ({
    sentText,
    incomingText = '',
    tone = null,
    language = null,
    contextTitle = '',
    personName = '',
    existingChatId = null,
    createNewChat = false
  }) => {
    if (!sentText) return;
    const additions = [];
    if (incomingText && incomingText.trim()) {
      additions.push({ sender: 'them', text: incomingText.trim() });
    }
    additions.push({ sender: 'you', text: sentText.trim() });

    if (createNewChat) {
      const currentActiveId = activeChatIdRef.current || activeChatId;
      const baseChats = Array.isArray(chatsRef.current) && chatsRef.current.length > 0 ? chatsRef.current : chats;
      const existingTarget = existingChatId ? baseChats.find(c => c.id === existingChatId) : null;
      const targetId = existingTarget ? existingTarget.id : (existingChatId || ('chat_' + Date.now()));

      const cleanPerson = personName.trim().slice(0, 32);
      const cleanedLabel = contextTitle
        ? contextTitle.replace(/\s+/g, ' ').trim().slice(0, 18)
        : '';
      const fallbackName = cleanedLabel
        ? `First DM: ${cleanedLabel}${contextTitle.trim().length > 18 ? '…' : ''}`
        : `First DM ${baseChats.length + 1}`;
      const newChatName = cleanPerson || existingTarget?.name || fallbackName;
      const nextLang = language || outputLang || existingTarget?.language || 'hi_latn';

      // Preserve current active chat (only if it is a DIFFERENT chat from targetId)
      const preservedChats = baseChats.map(c => {
        if (c.id === currentActiveId && c.id !== targetId) {
          return {
            ...c,
            receivedMessage,
            userIntent,
            language: outputLang,
            userSelectedLangManually,
            regionalVibe,
            textStyle,
            tone: replyVibe,
            userFeeling,
            hasGenerated,
            smartReplies: Array.isArray(smartReplies) ? [...smartReplies] : [],
            psychologyInsight,
            conversationHistory: Array.isArray(conversationHistory) ? [...conversationHistory] : [],
            selectedSentReply,
            isContinuingChat,
            nextIncomingMessage,
            nextUserIntent,
            inputMode,
            screenshotImage,
            screenshotMime,
            detectedContext
          };
        }
        return c;
      });

      const targetHistory = existingTarget
        ? [...(Array.isArray(existingTarget.conversationHistory) ? existingTarget.conversationHistory : []), ...additions]
        : additions;

      const targetChatObj = {
        id: targetId,
        name: newChatName,
        personaTag: 'First DM',
        tone: '',
        regionalVibe: 'all_india',
        language: nextLang,
        textStyle: 'clean',
        userFeeling: existingTarget?.userFeeling || 'chill',
        receivedMessage: '',
        userIntent: '',
        inputMode: 'text',
        screenshotImage: null,
        screenshotMime: 'image/png',
        detectedContext: null,
        conversationHistory: targetHistory,
        selectedSentReply: sentText.trim(),
        isContinuingChat: true,
        nextIncomingMessage: '',
        nextUserIntent: '',
        smartReplies: [],
        psychologyInsight: null,
        hasGenerated: false
      };

      const updatedChats = existingTarget
        ? preservedChats.map(c => (c.id === targetId ? targetChatObj : c))
        : [...preservedChats, targetChatObj];

      updateChatsState(updatedChats, targetId);
      applyChatFields(targetChatObj);
      setShowChatsBar(true);
      setFeatureMode('chat');

      if (workspaceReadyRef.current && !privateModeRef.current) {
        saveWorkspaceChatsApi({ activeChatId: targetId, chats: updatedChats });
      }

      if (onCopied) {
        onCopied(`"${newChatName}" ke naam se alag chat ready hai! Ab unka reply aane par yahan paste karein 💬`);
      }

      const toolEl = document.getElementById('assistant-tool');
      if (toolEl) {
        toolEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    const baseHistory = Array.isArray(conversationHistory) ? conversationHistory : [];
    const newHistory = [...baseHistory, ...additions];

    setReplyVibe('');
    setBasisError(false);
    setSelectedSentReply(sentText.trim());
    setConversationHistory(newHistory);
    setIsContinuingChat(true);
    setSmartReplies([]);
    setPsychologyInsight(null);
    setHasGenerated(false);
    setNextIncomingMessage('');
    setNextUserIntent('');
    if (decodedExplanation) setDecodedExplanation(null);
    setFeatureMode('chat');

    syncCurrentChatState({
      tone: '',
      conversationHistory: newHistory,
      selectedSentReply: sentText.trim(),
      isContinuingChat: true,
      smartReplies: [],
      psychologyInsight: null,
      hasGenerated: false,
      nextIncomingMessage: '',
      nextUserIntent: ''
    });

    if (onCopied) {
      onCopied('Chat thread started! Ab jab unka reply aaye toh yahan paste karke chat maintain karein 💬');
    }

    const toolEl = document.getElementById('assistant-tool');
    if (toolEl) {
      toolEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Apply fields of a chat tab into active component state
  const applyChatFields = (target) => {
    if (!target) return;
    activeChatIdRef.current = target.id;
    setActiveChatId(target.id);
    setReceivedMessage(target.receivedMessage || '');
    setUserIntent(target.userIntent || '');
    setOutputLang(target.language || 'hi_latn');
    setUserSelectedLangManually(Boolean(target.userSelectedLangManually));
    setDetectedInputLang(target.language || 'hi_latn');
    setRegionalVibe(target.regionalVibe || 'all_india');
    setTextStyle(target.textStyle || 'clean');
    setReplyVibe(target.tone || '');
    setUserFeeling(target.userFeeling || 'chill');
    setBasisError(false);
    setHasGenerated(Boolean(target.hasGenerated));
    setSmartReplies(Array.isArray(target.smartReplies) ? [...target.smartReplies] : []);
    setPsychologyInsight(target.psychologyInsight || null);
    setConversationHistory(Array.isArray(target.conversationHistory) ? [...target.conversationHistory] : []);
    setSelectedSentReply(target.selectedSentReply || '');
    setIsContinuingChat(Boolean(target.isContinuingChat));
    setNextIncomingMessage(target.nextIncomingMessage || '');
    setNextUserIntent(target.nextUserIntent || '');
    setInputMode(target.inputMode || 'text');
    setScreenshotImage(target.screenshotImage || null);
    setScreenshotMime(target.screenshotMime || 'image/png');
    setDetectedContext(target.detectedContext || null);
    setDecodedExplanation(null);
    setTweakingState({});
    setVariationOffset(0);
    setCopiedIndex(null);
    setEditingChatId(null);
  };

  // Update a specific chat tab by ID without ever leaking into another active chat tab
  const patchChatById = (targetId, patch = {}) => {
    if (!targetId) return;
    const baseChats = Array.isArray(chatsRef.current) && chatsRef.current.length > 0 ? chatsRef.current : chats;
    const updatedChats = baseChats.map(c => (c.id === targetId ? { ...c, ...patch } : c));
    const currentActiveId = activeChatIdRef.current || activeChatId;

    updateChatsState(updatedChats, currentActiveId);

    if (workspaceReadyRef.current && !privateModeRef.current) {
      saveWorkspaceChatsApi({ activeChatId: currentActiveId, chats: updatedChats });
    }
  };

  // Apply an async API result strictly to the chat tab that initiated the request
  const applyAsyncChatResult = (requestChatId, patch = {}, applyLiveUi = null) => {
    patchChatById(requestChatId, patch);
    if ((activeChatIdRef.current || activeChatId) === requestChatId && typeof applyLiveUi === 'function') {
      applyLiveUi();
    }
  };

  // Persist current active chat fields into state & Backend Database synchronously (React 19 safe)
  const syncCurrentChatState = (overrides = {}, explicitTargetChatId = null) => {
    const currentRefId = activeChatIdRef.current || activeChatId;
    // Never overwrite a newly switched tab with stale closure state from a previous render
    if (!explicitTargetChatId && currentRefId !== activeChatId) {
      return;
    }
    const targetId = explicitTargetChatId || currentRefId;
    patchChatById(targetId, {
      receivedMessage,
      userIntent,
      language: outputLang,
      userSelectedLangManually,
      regionalVibe,
      textStyle,
      tone: replyVibe,
      userFeeling,
      hasGenerated,
      smartReplies,
      psychologyInsight,
      conversationHistory,
      selectedSentReply,
      isContinuingChat,
      nextIncomingMessage,
      nextUserIntent,
      inputMode,
      screenshotImage,
      screenshotMime,
      detectedContext,
      ...overrides
    });
  };

  const handleTogglePrivateMode = () => {
    const next = !privateMode;
    privateModeRef.current = next;
    setPrivateMode(next);
    if (onCopied) {
      onCopied(
        next
          ? '🕵️ Private Mode ON — Chats & Mind Reader will NOT be saved to database!'
          : '☁️ Auto-Sync ON — Your chats will sync securely to your account.'
      );
    }
  };

  const handleClearAllHistory = async () => {
    setClearingHistory(true);
    try {
      await clearWorkspaceApi();
      const freshDefaults = DEFAULT_CHATS.map(c => ({ ...c }));
      updateChatsState(freshDefaults, freshDefaults[0].id);
      applyChatFields(freshDefaults[0]);
      setDecodedExplanation(null);
      if (onCopied) onCopied('🗑️ All chat history cleared from database!');
    } finally {
      setClearingHistory(false);
    }
  };

  // Auto-save active chat drafts, replies, and history to Database on change
  useEffect(() => {
    if (!workspaceReadyRef.current) return;
    const timer = setTimeout(() => {
      syncCurrentChatState();
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeChatId,
    receivedMessage,
    userIntent,
    outputLang,
    regionalVibe,
    textStyle,
    replyVibe,
    hasGenerated,
    smartReplies,
    psychologyInsight,
    conversationHistory,
    selectedSentReply,
    isContinuingChat,
    nextIncomingMessage,
    nextUserIntent,
    inputMode,
    detectedContext
  ]);

  // Switch between person tabs
  const handleSwitchChat = (targetChatId) => {
    const currentActiveId = activeChatIdRef.current || activeChatId;
    if (!targetChatId || targetChatId === currentActiveId) return;

    const currentSnapshot = {
      receivedMessage,
      userIntent,
      language: outputLang,
      userSelectedLangManually,
      regionalVibe,
      textStyle,
      tone: replyVibe,
      userFeeling,
      hasGenerated,
      smartReplies: Array.isArray(smartReplies) ? [...smartReplies] : [],
      psychologyInsight,
      conversationHistory: Array.isArray(conversationHistory) ? [...conversationHistory] : [],
      selectedSentReply,
      isContinuingChat,
      nextIncomingMessage,
      nextUserIntent,
      inputMode,
      screenshotImage,
      screenshotMime,
      detectedContext
    };

    const baseChats = Array.isArray(chatsRef.current) && chatsRef.current.length > 0 ? chatsRef.current : chats;
    const updatedChats = baseChats.map(c => c.id === currentActiveId ? { ...c, ...currentSnapshot } : c);
    updateChatsState(updatedChats, targetChatId);
    if (workspaceReadyRef.current && !privateModeRef.current) {
      saveWorkspaceChatsApi({ activeChatId: targetChatId, chats: updatedChats });
    }

    const target = updatedChats.find(c => c.id === targetChatId) || updatedChats[0];
    applyChatFields(target);
  };

  // Add new person chat tab
  const handleAddNewChat = (presetTone = 'flirty') => {
    const currentActiveId = activeChatIdRef.current || activeChatId;
    const newId = 'chat_' + Date.now();
    const baseChats = Array.isArray(chatsRef.current) && chatsRef.current.length > 0 ? chatsRef.current : chats;
    let name = `Person ${baseChats.length + 1}`;
    let regVibe = 'all_india';
    let lang = 'hi_latn';

    if (presetTone === 'flirty') {
      name = `Crush ${baseChats.length + 1}`;
    } else if (presetTone === 'professional') {
      name = `Client ${baseChats.length + 1}`;
      lang = 'en';
    } else if (presetTone === 'funny') {
      name = `Friend ${baseChats.length + 1}`;
    }

    const newChat = {
      id: newId,
      name,
      tone: '',
      regionalVibe: regVibe,
      language: lang,
      textStyle: 'clean',
      userFeeling: 'chill',
      receivedMessage: '',
      userIntent: '',
      inputMode: 'text',
      screenshotImage: null,
      screenshotMime: 'image/png',
      detectedContext: null,
      conversationHistory: [],
      selectedSentReply: '',
      isContinuingChat: false,
      nextIncomingMessage: '',
      nextUserIntent: '',
      smartReplies: [],
      psychologyInsight: null,
      hasGenerated: false
    };

    // Save current active chat first
    const updatedChats = [
      ...baseChats.map(c => c.id === currentActiveId ? {
        ...c,
        receivedMessage,
        userIntent,
        language: outputLang,
        userSelectedLangManually,
        regionalVibe,
        textStyle,
        tone: replyVibe,
        userFeeling,
        hasGenerated,
        smartReplies: Array.isArray(smartReplies) ? [...smartReplies] : [],
        psychologyInsight,
        conversationHistory: Array.isArray(conversationHistory) ? [...conversationHistory] : [],
        selectedSentReply,
        isContinuingChat,
        nextIncomingMessage,
        nextUserIntent,
        inputMode,
        screenshotImage,
        screenshotMime,
        detectedContext
      } : c),
      newChat
    ];

    updateChatsState(updatedChats, newId);
    if (workspaceReadyRef.current && !privateModeRef.current) {
      saveWorkspaceChatsApi({ activeChatId: newId, chats: updatedChats });
    }

    // Switch cleanly to new person
    applyChatFields(newChat);
  };

  // Delete chat tab
  const handleDeleteChat = (e, chatIdToDelete) => {
    e.stopPropagation();
    const baseChats = Array.isArray(chatsRef.current) && chatsRef.current.length > 0 ? chatsRef.current : chats;
    if (baseChats.length <= 1) return;

    const currentActiveId = activeChatIdRef.current || activeChatId;
    const filtered = baseChats.filter(c => c.id !== chatIdToDelete);
    const nextActiveId = currentActiveId === chatIdToDelete ? filtered[0].id : currentActiveId;
    updateChatsState(filtered, nextActiveId);
    if (workspaceReadyRef.current && !privateModeRef.current) {
      saveWorkspaceChatsApi({ activeChatId: nextActiveId, chats: filtered });
    }

    if (currentActiveId === chatIdToDelete) {
      applyChatFields(filtered[0]);
    }
  };

  // Rename chat tab
  const handleStartRename = (e, chat) => {
    if (e && e.stopPropagation) e.stopPropagation();
    setEditingChatId(chat.id);
    setEditingNameValue(chat.name);
  };

  const handleSaveRename = (chatId) => {
    if (editingNameValue && editingNameValue.trim()) {
      const newName = editingNameValue.trim();
      const currentActiveId = activeChatIdRef.current || activeChatId;
      const baseChats = Array.isArray(chatsRef.current) && chatsRef.current.length > 0 ? chatsRef.current : chats;
      const updated = baseChats.map(c => c.id === chatId ? { ...c, name: newName } : c);
      updateChatsState(updated, currentActiveId);
      if (workspaceReadyRef.current && !privateModeRef.current) {
        saveWorkspaceChatsApi({ activeChatId: currentActiveId, chats: updated });
      }
    }
    setEditingChatId(null);
  };

  // Load chats, saved replies, and backend status from Database (and re-sync on login/logout)
  useEffect(() => {
    let isMounted = true;
    workspaceReadyRef.current = false;

    // Ensure old browser chat cache keys are removed
    try {
      localStorage.removeItem('replyza_multi_chats_v1');
      localStorage.removeItem('replyza_multi_chats_v2');
      localStorage.removeItem('replyza_active_chat_id');
    } catch { /* ignore */ }

    checkBackendStatus().then(status => {
      if (isMounted) {
        setBackendStatus({ checked: true, online: status.online, geminiConfigured: status.geminiConfigured });
      }
    });

    fetchWorkspaceApi().then(ws => {
      if (!isMounted) return;
      if (ws && Array.isArray(ws.chats) && ws.chats.length > 0) {
        updateChatsState(ws.chats, ws.activeChatId || ws.chats[0].id);
        const target = ws.chats.find(c => c.id === ws.activeChatId) || ws.chats[0];
        applyChatFields(target);
      } else if (ws) {
        // User has an empty workspace in DB — preserve current unsaved chats if they already typed something before logging in
        const currentChats = Array.isArray(chatsRef.current) ? chatsRef.current : [];
        const hasUnsavedActivity = currentChats.some(
          c => (c.receivedMessage && c.receivedMessage.trim()) ||
               (Array.isArray(c.conversationHistory) && c.conversationHistory.length > 0) ||
               (Array.isArray(c.smartReplies) && c.smartReplies.length > 0)
        );
        if (hasUnsavedActivity && !privateModeRef.current) {
          saveWorkspaceChatsApi({ activeChatId: activeChatIdRef.current || activeChatId, chats: currentChats });
        } else if (!hasUnsavedActivity) {
          updateChatsState(DEFAULT_CHATS, DEFAULT_CHATS[0].id);
          applyChatFields(DEFAULT_CHATS[0]);
          if (!privateModeRef.current) {
            saveWorkspaceChatsApi({ activeChatId: DEFAULT_CHATS[0].id, chats: DEFAULT_CHATS });
          }
        }
      }
      workspaceReadyRef.current = true;
    }).catch(() => {
      workspaceReadyRef.current = true;
    });

    fetchSavedRepliesApi().then(items => {
      if (isMounted && Array.isArray(items)) {
        setSavedRepliesList(items);
      }
    }).catch(err => console.warn('Could not load saved replies:', err));

    return () => { isMounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // Save a reply to MongoDB collection
  const handleSaveReply = async (replyObj) => {
    const activeIncoming = isContinuingChat ? nextIncomingMessage : receivedMessage;
    const isAlreadySaved = savedRepliesList.some(r => r.text === replyObj.text);
    if (isAlreadySaved) {
      if (onCopied) onCopied('Already in your saved collection! ⭐');
      return;
    }

    setSavingText(replyObj.text);
    try {
      const savedDoc = await saveReplyToHistoryApi({
        text: replyObj.text,
        tag: replyObj.tag || 'Smart Reply',
        incomingMessage: activeIncoming || '',
        tone: replyVibe,
        regionalVibe,
        language: outputLang,
        personName: activeChat?.name || 'Contact'
      });

      if (savedDoc) {
        setSavedRepliesList(prev => [savedDoc, ...prev]);
        if (onCopied) onCopied('Reply saved! ⭐');
      }
    } catch (err) {
      console.error('Failed to save reply:', err);
      if (onCopied) onCopied('Failed to save reply.');
    } finally {
      setSavingText(null);
    }
  };

  // Delete a saved reply from MongoDB collection
  const handleDeleteSavedReply = async (id, text) => {
    try {
      await deleteSavedReplyApi(id);
      setSavedRepliesList(prev => prev.filter(r => (r._id ? r._id !== id : r.text !== text)));
      if (onCopied) onCopied('Removed from saved collection 🗑️');
    } catch (err) {
      console.error('Failed to delete saved reply:', err);
      if (onCopied) onCopied('Failed to remove reply.');
    }
  };

  // Copy item from saved modal
  const handleCopySavedItem = (text, id) => {
    navigator.clipboard.writeText(text);
    setSavedCopiedId(id);
    if (onCopied) onCopied('Reply copied to clipboard! 📋');
    setTimeout(() => setSavedCopiedId(null), 2000);
  };

  // Listen for Ctrl+V / Paste anywhere when in Screenshot Mode
  useEffect(() => {
    const handlePaste = (e) => {
      if (inputMode !== 'screenshot') return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              setScreenshotImage(event.target.result);
              setScreenshotMime(file.type || 'image/png');
              setDetectedContext(null);
            };
            reader.readAsDataURL(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [inputMode]);

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setScreenshotImage(event.target.result);
      setScreenshotMime(file.type || 'image/png');
      setDetectedContext(null);
    };
    reader.readAsDataURL(file);
  };

  const handleClearScreenshot = () => {
    setScreenshotImage(null);
    setDetectedContext(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Generate replies directly from screenshot via Gemini Vision AI
  const handleGenerateFromScreenshot = async () => {
    if (!screenshotImage) return;
    if (!replyVibe) {
      setBasisError(true);
      if (onCopied) onCopied('⚠️ Pehle select karein ki answer kis base par dena hai!');
      return;
    }
    setBasisError(false);

    const requestChatId = activeChatIdRef.current || activeChatId;
    setGeneratingChatId(requestChatId);
    try {
      const result = await fetchRepliesFromScreenshot({
        imageBase64: screenshotImage,
        mimeType: screenshotMime,
        userIntent: userIntent.trim(),
        tone: replyVibe,
        regionalVibe,
        language: outputLang,
        textStyle,
        userFeeling
      });

      const detectedCtx = {
        sender: result.detectedSender || 'Them',
        message: result.detectedIncomingMessage,
        summary: result.conversationSummary
      };
      const nextReplies = result.replies || [];
      const nextInsight = result.psychologyInsight || null;
      applyAsyncChatResult(
        requestChatId,
        {
          detectedContext: detectedCtx,
          receivedMessage: result.detectedIncomingMessage,
          smartReplies: nextReplies,
          psychologyInsight: nextInsight,
          hasGenerated: true
        },
        () => {
          setDetectedContext(detectedCtx);
          setReceivedMessage(result.detectedIncomingMessage);
          setSmartReplies(nextReplies);
          setPsychologyInsight(nextInsight);
          setHasGenerated(true);
        }
      );
    } catch (err) {
      console.error('Screenshot analysis failed:', err);
      if (onCopied) onCopied('Failed to analyze screenshot. Please try again.');
    } finally {
      setGeneratingChatId(prev => (prev === requestChatId ? null : prev));
    }
  };

  const vibes = [
    { id: 'feeling', label: 'Feeling & Emotion', emoji: '❤️' },
    { id: 'logic', label: 'Logic & Facts', emoji: '🧠' },
    { id: 'funny', label: 'Funny & Witty', emoji: '😂' },
    { id: 'professional', label: 'Professional & Polite', emoji: '💼' },
    { id: 'roast', label: 'Savage Roast / Stand', emoji: '🔥' }
  ];

  const activeRegionalMeta = SUPPORTED_REGIONAL_VIBES.find((v) => v.id === regionalVibe) || SUPPORTED_REGIONAL_VIBES[0];

  // Helper to re-generate when user toggles an option
  const regenerateWithNewOptions = async (overrides = {}) => {
    if (!hasGenerated) return;
    const activeIncoming = isContinuingChat ? nextIncomingMessage.trim() : receivedMessage.trim();
    const activeIntent = isContinuingChat ? nextUserIntent.trim() : userIntent.trim();
    const textToUse = activeIncoming || activeIntent;
    const activeBasis = overrides.tone || replyVibe;

    if (!textToUse || !activeBasis) return;

    const requestChatId = activeChatIdRef.current || activeChatId;
    setGeneratingChatId(requestChatId);
    try {
      const replies = await fetchSmartReplies({
        incomingMessage: textToUse,
        userIntent: activeIntent,
        conversationHistory: isContinuingChat ? conversationHistory : [],
        tone: activeBasis,
        platform: 'whatsapp',
        language: overrides.language || outputLang,
        regionalVibe: overrides.regionalVibe || regionalVibe,
        textStyle: overrides.textStyle || textStyle,
        userFeeling
      });
      const nextInsight = replies?.psychologyInsight || null;
      applyAsyncChatResult(
        requestChatId,
        {
          smartReplies: replies,
          ...(nextInsight ? { psychologyInsight: nextInsight } : {}),
          hasGenerated: true
        },
        () => {
          setSmartReplies(replies);
          if (nextInsight) {
            setPsychologyInsight(nextInsight);
          }
        }
      );
      refreshCreditsFromBackend?.();
    } catch (err) {
      console.error(err);
      if (err?.limitReached) {
        openLimitModal?.();
      }
    } finally {
      setGeneratingChatId(prev => (prev === requestChatId ? null : prev));
    }
  };

  // Auto-detect language when user types (updates input tag without mutating chosen output language)
  const handleMessageChange = (text) => {
    setReceivedMessage(text);
    if (decodedExplanation) setDecodedExplanation(null);
    if (text.trim()) {
      const detected = detectLanguage(text + ' ' + userIntent);
      setDetectedInputLang(detected);
    }
  };

  const handleIntentChange = (text) => {
    setUserIntent(text);
    if (text.trim() && !receivedMessage.trim()) {
      const detected = detectLanguage(text);
      setDetectedInputLang(detected);
    }
  };

  // Decode incoming message meaning in simple Hindi
  const handleDecodeMessage = async (customText) => {
    const textToDecode = (customText || (isContinuingChat ? nextIncomingMessage : receivedMessage)).trim();
    if (!textToDecode) {
      if (onCopied) onCopied('Please enter a message to decode first!');
      return;
    }

    const requestChatId = activeChatIdRef.current || activeChatId;
    setDecodingChatId(requestChatId);
    try {
      const data = await explainIncomingMessageApi({
        incomingMessage: textToDecode,
        tone: replyVibe
      });
      if ((activeChatIdRef.current || activeChatId) === requestChatId) {
        setDecodedExplanation(data);
      }
    } catch (err) {
      console.error(err);
      if (onCopied) onCopied('Could not decode message right now.');
    } finally {
      setDecodingChatId(prev => (prev === requestChatId ? null : prev));
    }
  };

  // Manual language switch
  const handleSelectLanguage = (langCode) => {
    setOutputLang(langCode);
    setUserSelectedLangManually(true);
    regenerateWithNewOptions({ language: langCode, userSelectedLangManually: true });
  };

  // Reset to auto language detection
  const handleResetToAuto = () => {
    setUserSelectedLangManually(false);
    const activeIncoming = isContinuingChat ? nextIncomingMessage : receivedMessage;
    const activeIntent = isContinuingChat ? nextUserIntent : userIntent;
    const detected = detectLanguage(activeIncoming + ' ' + activeIntent);
    setOutputLang(detected);
    setDetectedInputLang(detected);
    regenerateWithNewOptions({ language: detected, userSelectedLangManually: false });
  };

  // Select regional vibe (Indian state cultural nuance)
  const handleSelectRegionalVibe = (vibeId) => {
    setRegionalVibe(vibeId);
    regenerateWithNewOptions({ regionalVibe: vibeId });
  };

  // Select texting style (Natural short chat vs Clean full form)
  const handleSelectTextStyle = (styleId) => {
    setTextStyle(styleId);
    regenerateWithNewOptions({ textStyle: styleId });
  };

  // Change mandatory answer basis
  const handleSelectVibe = (vibeId) => {
    setReplyVibe(vibeId);
    setBasisError(false);
    regenerateWithNewOptions({ tone: vibeId });
  };

  // Generate initial replies
  const handleGenerate = async (offset = 0, explicitIntent = null) => {
    const cleanReceived = receivedMessage.trim();
    const cleanIntent = explicitIntent !== null ? explicitIntent.trim() : userIntent.trim();

    if (!cleanReceived && !cleanIntent) {
      if (onCopied) onCopied('Please enter a received message or what you want to say!');
      return;
    }

    if (!replyVibe) {
      setBasisError(true);
      if (onCopied) onCopied('⚠️ Pehle select karein ki answer kis base par dena hai!');
      return;
    }
    setBasisError(false);

    const textToUse = cleanReceived || cleanIntent;
    const lang = outputLang || 'en';
    const requestChatId = activeChatIdRef.current || activeChatId;

    setGeneratingChatId(requestChatId);

    try {
      const replies = await fetchSmartReplies({
        incomingMessage: textToUse,
        userIntent: cleanIntent,
        conversationHistory: [],
        tone: replyVibe,
        platform: 'whatsapp',
        language: lang,
        regionalVibe,
        textStyle,
        userFeeling
      });

      const nextInsight = replies?.psychologyInsight || null;
      const finalReplies = offset > 0 && replies.length > 0
        ? [...replies.slice(offset % replies.length), ...replies.slice(0, offset % replies.length)]
        : replies;

      applyAsyncChatResult(
        requestChatId,
        {
          receivedMessage: cleanReceived,
          userIntent: cleanIntent,
          smartReplies: finalReplies,
          psychologyInsight: nextInsight,
          hasGenerated: true
        },
        () => {
          setSmartReplies(finalReplies);
          setPsychologyInsight(nextInsight);
          setVariationOffset(offset);
          setHasGenerated(true);
        }
      );

      refreshCreditsFromBackend?.();
    } catch (err) {
      console.error(err);
      if (err?.limitReached) {
        openLimitModal?.();
        if (onCopied) onCopied('Daily credit limit reached! Please claim bonus credits or sign in.');
      } else {
        if (onCopied) onCopied(err.message || 'Failed to generate replies. Please try again.');
      }
    } finally {
      setGeneratingChatId(prev => (prev === requestChatId ? null : prev));
    }
  };

  // User confirms which reply they sent (proceeds to conversation flow)
  const handleSelectReplyAsSent = (replyText) => {
    setSelectedSentReply(replyText);
    const incomingForTurn = isContinuingChat
      ? nextIncomingMessage.trim()
      : (receivedMessage.trim() || detectedContext?.message?.trim() || '');

    const additions = [];
    if (incomingForTurn) {
      additions.push({ sender: 'them', text: incomingForTurn });
    } else if (!isContinuingChat) {
      additions.push({ sender: 'them', text: 'Conversation start' });
    }
    additions.push({ sender: 'you', text: replyText });

    const newHistory = [...conversationHistory, ...additions];
    setConversationHistory(newHistory);
    setIsContinuingChat(true);
    setSmartReplies([]);
    setPsychologyInsight(null);
    setHasGenerated(false);
    setReplyVibe('');
    setBasisError(false);
    setNextIncomingMessage('');
    setNextUserIntent('');
    if (decodedExplanation) setDecodedExplanation(null);

    syncCurrentChatState({
      tone: '',
      conversationHistory: newHistory,
      selectedSentReply: replyText,
      isContinuingChat: true,
      smartReplies: [],
      psychologyInsight: null,
      hasGenerated: false,
      nextIncomingMessage: '',
      nextUserIntent: ''
    });
  };

  // Generate next turn reply in conversation
  const handleGenerateNextTurn = async (offset = 0, explicitIntent = null) => {
    const cleanIncoming = nextIncomingMessage.trim();
    const cleanIntent = explicitIntent !== null ? explicitIntent.trim() : nextUserIntent.trim();

    if (!cleanIncoming && !cleanIntent) {
      if (onCopied) onCopied('Please enter what the other person replied or what you want to convey next!');
      return;
    }

    if (!replyVibe) {
      setBasisError(true);
      if (onCopied) onCopied('⚠️ Pehle select karein ki next answer kis base par dena hai!');
      return;
    }
    setBasisError(false);

    const textToUse = cleanIncoming || cleanIntent;
    const lang = outputLang || 'en';
    const requestChatId = activeChatIdRef.current || activeChatId;
    const requestHistory = Array.isArray(conversationHistory) ? [...conversationHistory] : [];

    setGeneratingChatId(requestChatId);

    try {
      const replies = await fetchSmartReplies({
        incomingMessage: textToUse,
        userIntent: cleanIntent,
        conversationHistory: requestHistory,
        tone: replyVibe,
        platform: 'whatsapp',
        language: lang,
        regionalVibe,
        textStyle,
        userFeeling
      });

      const nextInsight = replies?.psychologyInsight || null;
      const finalReplies = offset > 0 && replies.length > 0
        ? [...replies.slice(offset % replies.length), ...replies.slice(0, offset % replies.length)]
        : replies;

      applyAsyncChatResult(
        requestChatId,
        {
          nextIncomingMessage: cleanIncoming,
          nextUserIntent: cleanIntent,
          smartReplies: finalReplies,
          psychologyInsight: nextInsight,
          hasGenerated: true
        },
        () => {
          setSmartReplies(finalReplies);
          setPsychologyInsight(nextInsight);
          setVariationOffset(offset);
          setHasGenerated(true);
        }
      );

      refreshCreditsFromBackend?.();
    } catch (err) {
      console.error(err);
      if (err?.limitReached) {
        openLimitModal?.();
        if (onCopied) onCopied('Daily credit limit reached! Please claim bonus credits or sign in.');
      } else {
        if (onCopied) onCopied(err.message || 'Failed to generate next reply.');
      }
    } finally {
      setGeneratingChatId(prev => (prev === requestChatId ? null : prev));
    }
  };

  // Inline Mind Reading scan right below the chatbox (reads what's in their mind + what to say next)
  const handleQuickMindRead = async (overrideFeeling = null) => {
    const activeFeeling = overrideFeeling || userFeeling;
    const historyLines = Array.isArray(conversationHistory)
      ? conversationHistory.slice(-6).map(m => `${m.sender === 'them' ? 'Them' : 'Me'}: ${m.text}`).join('\n')
      : '';
    const latestMsg = isContinuingChat ? nextIncomingMessage.trim() : receivedMessage.trim();
    const combinedText = [historyLines, latestMsg ? `Them (Latest): ${latestMsg}` : ''].filter(Boolean).join('\n').trim();

    if (!combinedText && !(inputMode === 'screenshot' && screenshotImage)) {
      if (onCopied) onCopied('Pehle samne wale ka message paste karein ya screenshot daalein 🧠');
      return;
    }

    const requestChatId = activeChatIdRef.current || activeChatId;
    const relGuess = requestChatId.includes('work') ? 'work' : requestChatId.includes('friend') ? 'friend' : 'crush';
    setReadingMindChatId(requestChatId);
    try {
      const data = await analyzePsychologyApi({
        messagesText: combinedText,
        imageBase64: inputMode === 'screenshot' && screenshotImage ? screenshotImage : '',
        mimeType: screenshotMime,
        relationship: relGuess,
        language: outputLang,
        replyTone: replyVibe || 'auto',
        userIntent: (isContinuingChat ? nextUserIntent : userIntent).trim(),
        userFeeling: activeFeeling
      });

      const rawScore = Number(data.scores?.interest);
      const compactInsight = {
        moodTag: data.mindsetTag || 'Live Read 🧠',
        interestScore: Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 60,
        effortBalance: rawScore >= 70 ? 'Balanced / Engaged' : rawScore >= 45 ? 'Mixed Energy' : 'Low Effort',
        signalFlag: (Array.isArray(data.greenFlags) && data.greenFlags[0]) || (Array.isArray(data.redFlags) && data.redFlags[0]) || '',
        whatTheyThink: data.hiddenIntent || '',
        feelingNote: data.feelingAdvice || '',
        suggestedMove: data.bestMove || '',
        whatToSayNext: Array.isArray(data.whatToSayIdeas) ? data.whatToSayIdeas.slice(0, 3) : [],
        bestPickIndex: 0
      };
      applyAsyncChatResult(
        requestChatId,
        { psychologyInsight: compactInsight },
        () => setPsychologyInsight(compactInsight)
      );
      refreshCreditsFromBackend?.();
    } catch (err) {
      if (err?.limitReached) openLimitModal?.();
      if (onCopied) onCopied(err.message || 'Mind scan could not complete right now.');
    } finally {
      setReadingMindChatId(prev => (prev === requestChatId ? null : prev));
    }
  };

  const handleUseWhatToSayIdea = (ideaText) => {
    if (isContinuingChat) {
      setNextUserIntent(ideaText);
      if (replyVibe && (nextIncomingMessage.trim() || ideaText)) {
        handleGenerateNextTurn(0, ideaText);
      } else if (onCopied) {
        onCopied('Idea added! Ab answer basis chun kar Generate dabayein ✨');
      }
    } else {
      setUserIntent(ideaText);
      if (replyVibe && (receivedMessage.trim() || ideaText)) {
        handleGenerate(0, ideaText);
      } else if (onCopied) {
        onCopied('Idea added! Ab answer basis chun kar Generate dabayein ✨');
      }
    }
  };

  // 1-Tap Copy
  const copyReplyText = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      if (onCopied) onCopied('Copied to clipboard! Ready to paste into WhatsApp / Insta.');
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  // Share reply directly to WhatsApp as clean normal text (no watermark)
  const handleShareReplyToWhatsApp = (text) => {
    if (!text) return;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    if (onCopied) onCopied('Opening WhatsApp with your reply! Just pick a chat & send 💬');
  };

  // Copy reply cleanly & open Instagram DMs (or native share sheet if desired)
  const handleShareReplyToInstagram = async (text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch { /* ignore */ }
    window.open('https://www.instagram.com/direct/inbox/', '_blank', 'noopener,noreferrer');
    if (onCopied) onCopied('Reply copied! Paste & send in Instagram DM 📸');
  };

  // Native OS Share Sheet (sends normal plain text to WhatsApp, Insta, Telegram, SMS, etc.)
  const handleNativeShareReply = async (text, index) => {
    if (!text) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    await copyReplyText(text, index);
  };

  // 1-Tap Tweak for a single reply card (shorter, spicier, polite)
  const handleTweakReply = async (index, tweakType) => {
    const target = smartReplies[index];
    if (!target) return;

    const requestChatId = activeChatIdRef.current || activeChatId;
    const activeIncoming = isContinuingChat ? nextIncomingMessage.trim() : receivedMessage.trim();
    setTweakingState(prev => ({ ...prev, [index]: tweakType }));
    try {
      const tweaked = await tweakReplyApi({
        originalReply: target.text,
        tweakType,
        incomingMessage: activeIncoming,
        tone: replyVibe,
        regionalVibe,
        language: outputLang,
        textStyle
      });

      if (tweaked?.text) {
        const updatedReplies = smartReplies.map((item, idx) => {
          if (idx !== index) return item;
          return {
            ...item,
            originalBackup: item.originalBackup || {
              text: item.text,
              tag: item.tag,
              meaning: item.meaning
            },
            text: tweaked.text,
            tag: tweaked.tag || item.tag,
            meaning: tweaked.meaning || item.meaning
          };
        });

        applyAsyncChatResult(
          requestChatId,
          { smartReplies: updatedReplies },
          () => setSmartReplies(updatedReplies)
        );
        if (onCopied) onCopied(`Updated: ${tweaked.tag || 'Tweaked'} ✨`);
      }
    } catch (err) {
      console.warn('Tweak error:', err);
      if (onCopied) onCopied('Could not tweak reply right now.');
    } finally {
      if ((activeChatIdRef.current || activeChatId) === requestChatId) {
        setTweakingState(prev => ({ ...prev, [index]: null }));
      }
    }
  };

  const handleUndoTweak = (index) => {
    setSmartReplies(prev =>
      prev.map((item, idx) => {
        if (idx !== index || !item.originalBackup) return item;
        const { text, tag, meaning } = item.originalBackup;
        const restored = { ...item, text, tag, meaning };
        delete restored.originalBackup;
        return restored;
      })
    );
    if (onCopied) onCopied('Restored original reply ↩️');
  };

  // Run a zero-latency, zero-credit 1-Tap Instant Demo in Reply & Mind Reader
  const handleRunReplyDemo = (demo) => {
    setInputMode('text');
    setIsContinuingChat(false);
    setReceivedMessage(demo.receivedMessage);
    setUserIntent(demo.userIntent);
    setReplyVibe(demo.tone);
    setOutputLang(demo.language);
    setUserFeeling(demo.userFeeling || 'chill');
    setBasisError(false);
    setPsychologyInsight(demo.psychologyInsight);
    setSmartReplies(demo.replies);
    setHasGenerated(true);
    setDecodedExplanation(null);
    if (onCopied) {
      onCopied('Instant Demo loaded! Ab aap apna asli message paste karke try kar sakte hain ⚡');
    }
  };

  // Reset to fresh chat
  const handleStartFreshChat = () => {
    setReceivedMessage('');
    setUserIntent('');
    setConversationHistory([]);
    setSelectedSentReply('');
    setIsContinuingChat(false);
    setSmartReplies([]);
    setPsychologyInsight(null);
    setHasGenerated(false);
    setReplyVibe('');
    setBasisError(false);
    setNextIncomingMessage('');
    setNextUserIntent('');
    setDecodedExplanation(null);
    syncCurrentChatState({
      tone: '',
      receivedMessage: '',
      userIntent: '',
      conversationHistory: [],
      selectedSentReply: '',
      isContinuingChat: false,
      smartReplies: [],
      psychologyInsight: null,
      hasGenerated: false,
      nextIncomingMessage: '',
      nextUserIntent: ''
    });
  };

  return (
    <div className="simple-tool-container" id="assistant-tool">
      {/* =========================================================
          TOP FEATURE MODE SWITCHER: 2 Clean Tabs (Mind Reading lives inline below chatbox)
          ========================================================= */}
      <div className="feature-mode-switcher-bar" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        marginBottom: '20px',
        padding: '6px',
        background: 'rgba(15, 23, 42, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '16px',
        backdropFilter: 'blur(12px)',
        flexWrap: 'wrap'
      }}>
        <button
          type="button"
          onClick={() => setFeatureMode('opener')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: 'none',
            background: featureMode === 'opener'
              ? 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)'
              : 'transparent',
            color: featureMode === 'opener' ? '#FFFFFF' : '#94A3B8',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: featureMode === 'opener' ? '0 4px 14px rgba(236, 72, 153, 0.4)' : 'none'
          }}
        >
          <Sparkles size={16} />
          <span>👋 Start First DM</span>
          <span style={{
            fontSize: '0.68rem',
            padding: '2px 7px',
            background: 'rgba(255, 255, 255, 0.22)',
            borderRadius: '20px',
            textTransform: 'uppercase',
            fontWeight: 800
          }}>Pehli Baat</span>
        </button>

        <button
          type="button"
          onClick={() => setFeatureMode('chat')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '12px',
            border: 'none',
            background: featureMode === 'chat' ? 'var(--primary-gradient)' : 'transparent',
            color: featureMode === 'chat' ? '#FFFFFF' : '#94A3B8',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: featureMode === 'chat' ? '0 4px 14px rgba(99, 102, 241, 0.4)' : 'none'
          }}
        >
          <MessageSquare size={16} />
          <span>💬 Reply &amp; Mind Reader</span>
        </button>
      </div>

      {/* Focused Stage View */}
      {featureMode === 'opener' ? (
        <div style={{ marginTop: '10px', maxWidth: '880px', marginInline: 'auto' }}>
          <IcebreakerGenerator
            triggerToast={onCopied}
            onOpenStoryCard={setStoryCardData}
            onContinueInChat={handleContinueInChatFromTool}
            onSyncFirstDmChat={handleUpsertFirstDmChat}
            privateMode={privateMode}
          />
        </div>
      ) : (
        /* Focused Single-Column Layout for Chat & Kalesh */
        <div style={{ maxWidth: '880px', margin: '0 auto' }}>
        <div className="assistant-main-col">
          {/* Clean Top Utility Strip: Text vs Screenshot + Collapsible Chats, Saved, More Style */}
          <div className="utility-strip-bar" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '14px',
            padding: '10px 12px',
            background: 'rgba(15, 23, 42, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '14px'
          }}>
            {/* Input Type Switcher */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setInputMode('text')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '9px',
                  border: inputMode === 'text' ? '1px solid rgba(129, 140, 248, 0.6)' : '1px solid transparent',
                  background: inputMode === 'text' ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255,255,255,0.04)',
                  color: inputMode === 'text' ? '#FFFFFF' : '#94A3B8',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <MessageSquare size={14} />
                <span>📝 Type / Paste Text</span>
              </button>

              <button
                type="button"
                onClick={() => setInputMode('screenshot')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '9px',
                  border: inputMode === 'screenshot' ? '1px solid rgba(236, 72, 153, 0.6)' : '1px solid transparent',
                  background: inputMode === 'screenshot' ? 'rgba(236, 72, 153, 0.24)' : 'rgba(255,255,255,0.04)',
                  color: inputMode === 'screenshot' ? '#FBCFE8' : '#94A3B8',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                <Camera size={14} />
                <span>📸 Chat Screenshot</span>
              </button>
            </div>

            {/* Optional Tools: Saved, Chats, Style */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setIsSavedModalOpen(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 10px',
                  borderRadius: '9px',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  background: 'rgba(245, 158, 11, 0.1)',
                  color: '#FDE68A',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                title="View your saved replies"
              >
                <Star size={13} color="#FBBF24" />
                <span>Saved ({savedRepliesList.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setShowChatsBar(prev => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 10px',
                  borderRadius: '9px',
                  border: showChatsBar ? '1px solid rgba(129, 140, 248, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
                  background: showChatsBar ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  color: showChatsBar ? '#E0E7FF' : '#CBD5E1',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                title="Manage separate chats for different people"
              >
                <Users size={13} color="#818CF8" />
                <span>Chats ({chats.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAdvancedStyle(prev => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 10px',
                  borderRadius: '9px',
                  border: showAdvancedStyle ? '1px solid rgba(16, 185, 129, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
                  background: showAdvancedStyle ? 'rgba(16, 185, 129, 0.18)' : 'rgba(255, 255, 255, 0.04)',
                  color: showAdvancedStyle ? '#A7F3D0' : '#CBD5E1',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
                title="Change city vibe & chat shortcuts"
              >
                <Sliders size={13} color="#34D399" />
                <span>Style ({activeRegionalMeta?.emoji})</span>
              </button>

              <button
                type="button"
                onClick={handleTogglePrivateMode}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 10px',
                  borderRadius: '9px',
                  border: privateMode ? '1px solid rgba(16, 185, 129, 0.7)' : '1px solid rgba(255, 255, 255, 0.12)',
                  background: privateMode ? 'rgba(16, 185, 129, 0.22)' : 'rgba(255, 255, 255, 0.04)',
                  color: privateMode ? '#6EE7B7' : '#CBD5E1',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                title="Private Mode: Chat history won't be saved to the database"
              >
                <EyeOff size={13} color={privateMode ? '#34D399' : '#94A3B8'} />
                <span>{privateMode ? 'Private: ON' : 'Private Mode'}</span>
              </button>

              <button
                type="button"
                onClick={handleClearAllHistory}
                disabled={clearingHistory}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 10px',
                  borderRadius: '9px',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  background: 'rgba(239, 68, 68, 0.08)',
                  color: '#FCA5A5',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: clearingHistory ? 'wait' : 'pointer'
                }}
                title="Delete all your saved chat workspace history from database"
              >
                <Trash2 size={13} color="#F87171" />
                <span>{clearingHistory ? 'Clearing...' : 'Clear History'}</span>
              </button>
            </div>
          </div>

          {privateMode && (
            <div style={{
              marginBottom: '12px',
              padding: '8px 12px',
              borderRadius: '10px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              color: '#A7F3D0',
              fontSize: '0.79rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <EyeOff size={14} color="#34D399" />
              <span>
                <strong>Private Mode Active:</strong> Chats won’t be saved to the database & phone/email/UPI details are auto-masked before AI processing.
              </span>
            </div>
          )}

          {/* Collapsible Style Drawer (City Vibe + Chat Shortcuts) */}
          {showAdvancedStyle && (
            <div style={{
              marginBottom: '14px',
              padding: '14px 16px',
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '14px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              gap: '12px'
            }}>
              <div>
                <label htmlFor="sidebar-state-select" className="sidebar-field-label" style={{ marginBottom: '6px' }}>
                  <MapPin size={14} color="#F43F5E" />
                  <span>City / Regional Vibe:</span>
                </label>
                <select
                  id="sidebar-state-select"
                  className="sidebar-select-dropdown"
                  value={regionalVibe}
                  onChange={(e) => handleSelectRegionalVibe(e.target.value)}
                >
                  {SUPPORTED_REGIONAL_VIBES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.emoji} {v.label} — {v.desc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sidebar-style-select" className="sidebar-field-label" style={{ marginBottom: '6px' }}>
                  <Zap size={14} color="#10B981" />
                  <span>Writing Style:</span>
                </label>
                <select
                  id="sidebar-style-select"
                  className="sidebar-select-dropdown"
                  value={textStyle}
                  onChange={(e) => handleSelectTextStyle(e.target.value)}
                >
                  {SUPPORTED_TEXT_STYLES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.emoji} {st.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Active Conversations (Collapsible Multi-Person Mode) */}
          {(showChatsBar || isContinuingChat || chats.some(c => c.isContinuingChat || (c.conversationHistory && c.conversationHistory.length > 0))) && (
          <div className="active-chats-bar-wrapper" style={{
            marginBottom: '16px',
            padding: '12px 14px',
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '14px',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
              flexWrap: 'wrap',
              gap: '8px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={16} color="#818CF8" />
                <span style={{ fontWeight: 700, fontSize: '0.86rem', color: '#F8FAFC' }}>
                  Active Conversations:
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.74rem', color: '#94A3B8' }}>
                  Tone and conversation history are saved independently for each chat
                </span>

                {/* Explicit Rename Active Chat Button */}
                {activeChat && (
                  <button
                    type="button"
                    onClick={(e) => handleStartRename(e, activeChat)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      background: 'rgba(99, 102, 241, 0.18)',
                      border: '1px solid rgba(129, 140, 248, 0.4)',
                      borderRadius: '6px',
                      padding: '3px 9px',
                      color: '#C7D2FE',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                    title={`Rename active conversation: "${activeChat.name}"`}
                  >
                    <Pencil size={11} color="#818CF8" />
                    <span>Rename Active Chat</span>
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Tabs Row */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              overflowX: 'auto',
              paddingBottom: '4px',
              scrollbarWidth: 'none'
            }}>
              {chats.map((c) => {
                const isActive = c.id === activeChatId;
                const isEditing = editingChatId === c.id;
                const emoji = getToneEmoji(isActive ? replyVibe : c.tone);

                return (
                  <div
                    key={c.id}
                    onClick={() => handleSwitchChat(c.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '7px 12px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      border: isActive
                        ? '1px solid rgba(168, 85, 247, 0.65)'
                        : '1px solid rgba(255, 255, 255, 0.08)',
                      background: isActive
                        ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.35) 0%, rgba(168, 85, 247, 0.3) 100%)'
                        : 'rgba(255, 255, 255, 0.04)',
                      color: isActive ? '#FFFFFF' : '#94A3B8',
                      fontWeight: isActive ? 600 : 500,
                      fontSize: '0.84rem',
                      boxShadow: isActive ? '0 0 14px rgba(99, 102, 241, 0.28)' : 'none',
                      transition: 'all 0.18s ease',
                      flexShrink: 0
                    }}
                  >
                    <span>{emoji}</span>

                    {isEditing ? (
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={editingNameValue}
                          autoFocus
                          onChange={(e) => setEditingNameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRename(c.id);
                            if (e.key === 'Escape') setEditingChatId(null);
                          }}
                          placeholder="Chat name..."
                          style={{
                            background: 'rgba(0, 0, 0, 0.85)',
                            border: '1.5px solid #818CF8',
                            borderRadius: '5px',
                            color: '#FFF',
                            fontSize: '0.82rem',
                            padding: '3px 8px',
                            outline: 'none',
                            width: '130px',
                            fontWeight: 600
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRename(c.id)}
                          title="Save name (Enter)"
                          style={{
                            background: '#10B981',
                            border: 'none',
                            color: '#FFF',
                            borderRadius: '4px',
                            padding: '3px 6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Check size={12} strokeWidth={3} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingChatId(null)}
                          title="Cancel (Esc)"
                          style={{
                            background: 'rgba(239, 68, 68, 0.25)',
                            border: '1px solid rgba(239, 68, 68, 0.5)',
                            color: '#F87171',
                            borderRadius: '4px',
                            padding: '3px 6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <X size={12} strokeWidth={3} />
                        </button>
                      </div>
                    ) : (
                      <span
                        onDoubleClick={(e) => handleStartRename(e, c)}
                        title="Double-click to rename"
                        style={{ whiteSpace: 'nowrap', userSelect: 'none' }}
                      >
                        {c.name}
                      </span>
                    )}

                    {/* Edit / Rename Button on Tab */}
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={(e) => handleStartRename(e, c)}
                        title={`Rename "${c.name}"`}
                        style={{
                          background: isActive ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.05)',
                          border: isActive ? '1px solid rgba(255, 255, 255, 0.22)' : '1px solid rgba(255, 255, 255, 0.08)',
                          color: isActive ? '#E0E7FF' : '#94A3B8',
                          cursor: 'pointer',
                          padding: '2px 6px',
                          borderRadius: '5px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <Pencil size={10} />
                        {isActive && <span>Rename</span>}
                      </button>
                    )}

                    {/* Close Tab (only if more than 1 tab) */}
                    {chats.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteChat(e, c.id)}
                        title="Close this chat tab"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: isActive ? '#F87171' : '#64748B',
                          cursor: 'pointer',
                          padding: '2px',
                          display: 'flex',
                          alignItems: 'center',
                          borderRadius: '50%'
                        }}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                );
              })}

              {/* Plus Add New Tab Button */}
              <button
                type="button"
                onClick={() => handleAddNewChat('flirty')}
                title="Start conversation with another person"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 12px',
                  borderRadius: '10px',
                  border: '1px dashed rgba(255, 255, 255, 0.25)',
                  background: 'rgba(255, 255, 255, 0.04)',
                  color: '#38BDF8',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.2s'
                }}
              >
                <Plus size={14} />
                <span>➕ Add Person</span>
              </button>
            </div>
          </div>
          )}

          {/* =========================================================
              KALESH & SAVAGE ROAST MODE HIGHLIGHT BANNER
              ========================================================= */}
          {(replyVibe === 'roast' || replyVibe === 'kalesh') && (
            <div style={{
              marginBottom: '16px',
              padding: '14px 16px',
              background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.18) 0%, rgba(245, 158, 11, 0.14) 100%)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              borderRadius: '14px',
              boxShadow: '0 4px 20px rgba(239, 68, 68, 0.15)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '10px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Flame size={20} color="#EF4444" />
                  <div>
                    <span style={{ fontWeight: 800, fontSize: '0.92rem', color: '#F8FAFC' }}>
                      💥 Kalesh & Savage Roast Mode Active
                    </span>
                    <span style={{
                      marginLeft: '8px',
                      fontSize: '0.7rem',
                      padding: '2px 7px',
                      background: 'rgba(239, 68, 68, 0.3)',
                      color: '#FCA5A5',
                      borderRadius: '10px',
                      fontWeight: 700
                    }}>
                      Brutal Comebacks
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ fontSize: '0.78rem', color: '#CBD5E1', marginBottom: '10px' }}>
                Group chats me dosto ki bolti band karni ho ya kisi rude message ka brutal reply dena ho — select a scenario below:
              </div>

              {/* Quick Roast Scenarios */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {[
                  { label: '🥊 Dost bohot flex kar raha hai', msg: 'Bhai maine nayi gaadi aur iPhone le liya tu kya kar raha hai?', intent: 'Iska ghamand todne wala savage desi roast do' },
                  { label: '🤦‍♂️ Arey kehna kya chahte ho', msg: 'Ekdum confusing aur faltu lamba message aaya hai', intent: 'Chatur style me roast karo ki kehna kya chahte ho bhai' },
                  { label: '🦈 Bhai kya kar raha hai tu', msg: 'Dost koi ajeeb si bakwaas scheme bata raha hai', intent: 'Ashneer Grover style brutal reality check do' },
                  { label: '🧊 Ex / Rude cold shutdown', msg: 'Hey, missed me? Ya koi attitude dikha raha hai', intent: 'Aisa cold savage burn do ki aage bolne ki himmat na ho' },
                  { label: '👑 I am out of your league', msg: 'Koi oversmart ban raha hai', intent: 'Classy way me bol do I am out of your league' }
                ].map((scen, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setReceivedMessage(scen.msg);
                      setUserIntent(scen.intent);
                      if (onCopied) onCopied(`Loaded: ${scen.label}`);
                    }}
                    style={{
                      background: 'rgba(15, 23, 42, 0.7)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '7px',
                      padding: '4px 9px',
                      color: '#FED7AA',
                      fontSize: '0.74rem',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {scen.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW A: INITIAL FIRST MESSAGE FORM
              ========================================================= */}
          {!isContinuingChat ? (
            <div className="chat-initial-form">
              {inputMode === 'screenshot' ? (
                /* Screenshot / Image Mode directly in Main Area */
                <div className="screenshot-main-content-flow">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageFileChange}
                  />
                  {!screenshotImage ? (
                    <div
                      className="screenshot-main-empty-notice"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            setScreenshotImage(event.target.result);
                            setScreenshotMime(file.type || 'image/png');
                            setDetectedContext(null);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    >
                      <Camera size={36} color="#EC4899" style={{ margin: '0 auto 10px' }} />
                      <h4 style={{ color: '#F8FAFC', margin: '0 0 6px', fontSize: '1rem', fontWeight: 700 }}>
                        📸 1. Chat Screenshot Upload Karein
                      </h4>
                      <p style={{ color: '#94A3B8', fontSize: '0.84rem', margin: '0 0 16px', maxWidth: '460px', marginInline: 'auto', lineHeight: '1.45' }}>
                        WhatsApp ya Instagram chat ka screenshot yahan upload/drop karein (ya <strong>Ctrl + V</strong> paste karein). AI chat padhkar best replies bana dega.
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                          background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.25) 0%, rgba(139, 92, 246, 0.25) 100%)',
                          border: '1px solid rgba(236, 72, 153, 0.5)',
                          color: '#FBCFE8',
                          padding: '10px 20px',
                          borderRadius: '10px',
                          fontSize: '0.86rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '7px'
                        }}
                      >
                        <UploadCloud size={16} />
                        <span>Choose Screenshot</span>
                      </button>
                      <div style={{
                        marginTop: '12px',
                        fontSize: '0.74rem',
                        color: '#6EE7B7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}>
                        <ShieldCheck size={13} color="#10B981" />
                        <span>Screenshots are analyzed live & never saved to our database • No WhatsApp/Insta login</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Inline Screenshot Preview */}
                      <div style={{
                        position: 'relative',
                        background: '#020617',
                        border: '1px solid rgba(236, 72, 153, 0.35)',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        marginBottom: '14px'
                      }}>
                        <img
                          src={screenshotImage}
                          alt="Screenshot Preview"
                          style={{
                            maxHeight: '210px',
                            width: '100%',
                            objectFit: 'contain',
                            display: 'block'
                          }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          display: 'flex',
                          gap: '6px'
                        }}>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            style={{
                              background: 'rgba(15, 23, 42, 0.85)',
                              color: '#FFF',
                              border: '1px solid rgba(255,255,255,0.25)',
                              padding: '4px 10px',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            Change
                          </button>
                          <button
                            type="button"
                            onClick={handleClearScreenshot}
                            style={{
                              background: 'rgba(239, 68, 68, 0.9)',
                              color: '#FFF',
                              border: 'none',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              cursor: 'pointer'
                            }}
                            title="Remove screenshot"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Detected Context Banner */}
                      {detectedContext && (
                        <div style={{
                          background: 'rgba(99, 102, 241, 0.12)',
                          border: '1px solid rgba(99, 102, 241, 0.3)',
                          borderRadius: '10px',
                          padding: '12px 14px',
                          marginBottom: '14px',
                          fontSize: '0.85rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#818CF8', fontWeight: 600, marginBottom: '4px' }}>
                            <MessageSquare size={14} />
                            <span>Detected Last Message from {detectedContext.sender}:</span>
                          </div>
                          <div style={{ color: '#F8FAFC', fontStyle: 'italic', fontWeight: 500 }}>
                            "{detectedContext.message}"
                          </div>
                          {detectedContext.summary && (
                            <div style={{ color: '#94A3B8', fontSize: '0.78rem', marginTop: '4px' }}>
                              Context: {detectedContext.summary}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Optional Hint */}
                      <div className="simple-input-label-row">
                        <label htmlFor="screenshot-intent-input" className="simple-field-label">
                          What Do You Want to Convey? <span className="optional-tag">Optional</span>
                        </label>
                        {userIntent && (
                          <button
                            type="button"
                            className="simple-clear-btn"
                            onClick={() => setUserIntent('')}
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <div className="simple-textarea-wrapper">
                        <textarea
                          id="screenshot-intent-input"
                          className="simple-textarea optional-input"
                          rows={2}
                          value={userIntent}
                          onChange={(e) => setUserIntent(e.target.value)}
                          placeholder="Optional: kya bolna chahte ho? (e.g., 'Kal coffee ke liye haan bol do')..."
                        />
                      </div>

                      {/* Quick Language & Mandatory Basis Pills for Screenshot Mode */}
                      <div style={{
                        marginTop: '12px',
                        padding: '10px 12px',
                        background: basisError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 23, 42, 0.55)',
                        border: basisError ? '1px solid rgba(239, 68, 68, 0.7)' : '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                      }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: basisError ? '#FCA5A5' : '#E2E8F0' }}>
                          Answer kis base par dena hai? <span style={{ color: '#F472B6' }}>* (Select karna zaroori hai)</span>
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {SUPPORTED_REPLY_LANGUAGES.map((l) => (
                            <button
                              key={l.code}
                              type="button"
                              onClick={() => handleSelectLanguage(l.code)}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '9999px',
                                border: outputLang === l.code ? '1px solid #818CF8' : '1px solid rgba(148, 163, 184, 0.22)',
                                background: outputLang === l.code ? 'rgba(99, 102, 241, 0.28)' : 'rgba(15, 23, 42, 0.6)',
                                color: outputLang === l.code ? '#FFFFFF' : '#94A3B8',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              {l.flag} {l.label}
                            </button>
                          ))}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {vibes.map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => handleSelectVibe(v.id)}
                              style={{
                                padding: '4px 10px',
                                borderRadius: '9999px',
                                border: replyVibe === v.id ? '1px solid #EC4899' : '1px solid rgba(148, 163, 184, 0.2)',
                                background: replyVibe === v.id ? 'rgba(236, 72, 153, 0.25)' : 'rgba(15, 23, 42, 0.55)',
                                color: replyVibe === v.id ? '#FFFFFF' : '#CBD5E1',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                cursor: 'pointer'
                              }}
                            >
                              {v.emoji} {v.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Screenshot Generate Button */}
                      <button
                        type="button"
                        className="simple-generate-btn"
                        style={{
                          background: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 50%, #6366F1 100%)',
                          boxShadow: '0 4px 18px rgba(236, 72, 153, 0.35)',
                          marginTop: '10px'
                        }}
                        onClick={handleGenerateFromScreenshot}
                        disabled={isGenerating || !screenshotImage}
                      >
                        <Sparkles size={18} />
                        <span>
                          {isGenerating
                            ? '✨ Vision AI is analyzing chat & drafting replies...'
                            : 'Analyze Screenshot & Generate Replies'}
                        </span>
                      </button>
                    </>
                  )}
                </div>
              ) : (
                /* Traditional Text Form */
                <>
                  {/* Field 1: Incoming message */}
                  {/* ⚡ 1-Tap Instant Demo Chips (Only shown when box is empty) */}
                  {!receivedMessage.trim() && !userIntent.trim() && !hasGenerated && (
                    <div style={{
                      marginBottom: '12px',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      background: 'rgba(99, 102, 241, 0.08)',
                      border: '1px dashed rgba(129, 140, 248, 0.38)'
                    }}>
                      <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#A5B4FC', marginBottom: '7px' }}>
                        ⚡ Try in 1 Tap (Zero Typing Demo):
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {REPLY_INSTANT_DEMOS.map((demo) => (
                          <button
                            key={demo.id}
                            type="button"
                            onClick={() => handleRunReplyDemo(demo)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '9999px',
                              border: '1px solid rgba(129, 140, 248, 0.35)',
                              background: 'rgba(15, 23, 42, 0.72)',
                              color: '#E0E7FF',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            {demo.chipLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="simple-input-label-row">
                    <label htmlFor="received-msg-input" className="simple-field-label">
                      1. Unka message kya aaya? <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 400 }}>(Paste karein)</span>
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <VoiceMicButton
                        onTranscript={(text) => handleMessageChange(receivedMessage ? `${receivedMessage} ${text}` : text)}
                        onNotify={onCopied}
                        label="Bol ke likhein"
                      />
                      {receivedMessage && (
                        <button
                          type="button"
                          className="simple-clear-btn"
                          onClick={() => handleMessageChange('')}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="simple-textarea-wrapper">
                    <textarea
                      id="received-msg-input"
                      className="simple-textarea"
                      rows={2}
                      value={receivedMessage}
                      onChange={(e) => handleMessageChange(e.target.value)}
                      placeholder="Unka WhatsApp ya Insta message paste karein... (e.g., 'Are you free tomorrow evening?')"
                    />
                  </div>

                  {/* 🔍 Decoder / Explain in Hindi button & card */}
                  {receivedMessage.trim() && (
                    <div style={{ marginTop: '8px', marginBottom: '4px' }}>
                      {!decodedExplanation ? (
                        <button
                          type="button"
                          onClick={() => handleDecodeMessage()}
                          disabled={isDecoding}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '5px 12px',
                            borderRadius: '7px',
                            background: 'rgba(99, 102, 241, 0.12)',
                            color: '#A5B4FC',
                            border: '1px solid rgba(99, 102, 241, 0.3)',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: isDecoding ? 'wait' : 'pointer',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <HelpCircle size={14} color="#818CF8" />
                          <span>{isDecoding ? 'Decoding meaning in Hindi...' : '🔍 Iska matlab samjho (Explain in Hindi)'}</span>
                        </button>
                      ) : (
                        <div style={{
                          background: 'rgba(15, 23, 42, 0.85)',
                          border: '1px solid rgba(99, 102, 241, 0.35)',
                          borderRadius: '10px',
                          padding: '12px 14px',
                          fontSize: '0.82rem',
                          color: '#E2E8F0',
                          lineHeight: 1.5,
                          boxShadow: '0 4px 16px rgba(0,0,0,0.25)'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontWeight: 700, color: '#A5B4FC', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <Lightbulb size={14} color="#FBBF24" /> Message Breakdown
                              </span>
                              <span style={{
                                background: '#312E81',
                                color: '#C7D2FE',
                                padding: '2px 8px',
                                borderRadius: '9999px',
                                fontSize: '0.72rem',
                                fontWeight: 600
                              }}>
                                {decodedExplanation.detectedTone}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setDecodedExplanation(null)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                color: '#94A3B8',
                                cursor: 'pointer',
                                fontSize: '0.75rem',
                                padding: '2px 6px'
                              }}
                            >
                              ✕ Close
                            </button>
                          </div>
                          <div style={{ marginBottom: '6px' }}>
                            <strong style={{ color: '#FCD34D' }}>Asli Matlab: </strong>
                            <span>{decodedExplanation.meaningInHindi}</span>
                          </div>
                          {decodedExplanation.vibeNote && (
                            <div style={{ marginBottom: '6px', color: '#CBD5E1', fontSize: '0.78rem' }}>
                              <strong style={{ color: '#67E8F9' }}>Vibe Check: </strong>
                              <span>{decodedExplanation.vibeNote}</span>
                            </div>
                          )}
                          {decodedExplanation.suggestedAction && (
                            <div style={{ color: '#6EE7B7', fontSize: '0.78rem' }}>
                              <strong style={{ color: '#34D399' }}>💡 Best Way to Reply: </strong>
                              <span>{decodedExplanation.suggestedAction}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ✍️ Broken / Rough English Reassurance Note */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginTop: '12px',
                    marginBottom: '6px',
                    fontSize: '0.74rem',
                    color: '#94A3B8'
                  }}>
                    <span style={{ color: '#38BDF8' }}>✍️</span>
                    <span>Rough / Broken English ya Hinglish me socho? Yahan freely type karo, Replyza ise Fluent English bana dega!</span>
                  </div>

                  {/* Field 2 (OPTIONAL): What you want to say / feeling */}
                  <div className="simple-input-label-row">
                    <label htmlFor="user-intent-input" className="simple-field-label">
                      2. Aap kya bolna chahte ho? <span className="optional-tag">Optional</span>
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <VoiceMicButton
                        onTranscript={(text) => handleIntentChange(userIntent ? `${userIntent} ${text}` : text)}
                        onNotify={onCopied}
                        label="Bol ke btao 🎤"
                      />
                      {userIntent && (
                        <button
                          type="button"
                          className="simple-clear-btn"
                          onClick={() => handleIntentChange('')}
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="simple-textarea-wrapper">
                    <textarea
                      id="user-intent-input"
                      className="simple-textarea optional-input"
                      rows={2}
                      value={userIntent}
                      onChange={(e) => handleIntentChange(e.target.value)}
                      placeholder="Hindi/Hinglish me apni baat likhein (e.g., 'Kal shaam ko free hu milte hain') — khaali chhodne par AI khud best reply soch lega!"
                    />
                  </div>

                  {/* Step 3: Mandatory Answer Basis & Language right above Generate */}
                  <div style={{
                    marginTop: '14px',
                    padding: '12px 14px',
                    background: basisError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 23, 42, 0.55)',
                    border: basisError ? '1px solid rgba(239, 68, 68, 0.75)' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: basisError ? '#FCA5A5' : '#E2E8F0' }}>
                        3. Answer kis base par dena hai? <span style={{ color: '#F472B6' }}>* (Select karna zaroori hai)</span>
                      </span>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {SUPPORTED_REPLY_LANGUAGES.map((l) => (
                          <button
                            key={l.code}
                            type="button"
                            onClick={() => handleSelectLanguage(l.code)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '9999px',
                              border: outputLang === l.code ? '1px solid #818CF8' : '1px solid rgba(148, 163, 184, 0.22)',
                              background: outputLang === l.code ? 'rgba(99, 102, 241, 0.28)' : 'rgba(15, 23, 42, 0.6)',
                              color: outputLang === l.code ? '#FFFFFF' : '#94A3B8',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            {l.flag} {l.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {vibes.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleSelectVibe(v.id)}
                          style={{
                            padding: '5px 11px',
                            borderRadius: '9999px',
                            border: replyVibe === v.id
                              ? (v.id === 'roast' ? '1px solid #EF4444' : '1px solid #A855F7')
                              : '1px solid rgba(148, 163, 184, 0.2)',
                            background: replyVibe === v.id
                              ? (v.id === 'roast' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(168, 85, 247, 0.25)')
                              : 'rgba(15, 23, 42, 0.55)',
                            color: replyVibe === v.id ? '#FFFFFF' : '#CBD5E1',
                            fontSize: '0.76rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          {v.emoji} {v.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Generate Button */}
                  <button
                    type="button"
                    className="simple-generate-btn"
                    onClick={() => handleGenerate(0)}
                    disabled={isGenerating}
                    style={{
                      marginTop: '14px',
                      background: replyVibe === 'roast' ? 'linear-gradient(135deg, #EF4444 0%, #F59E0B 100%)' : undefined,
                      boxShadow: replyVibe === 'roast' ? '0 4px 15px rgba(239, 68, 68, 0.4)' : undefined
                    }}
                  >
                    {replyVibe === 'roast' ? <Flame size={18} /> : <Sparkles size={18} />}
                    <span>
                      {isGenerating
                        ? (replyVibe === 'roast' ? 'Savage Roasts Ban Rahe Hain... 🔥' : 'Psychology Samajh Ke Replies Ban Rahe Hain... ✨')
                        : (replyVibe === 'roast' ? '🔥 Savage Comebacks Banao' : '✨ Psychology & 3 Replies Banao')}
                    </span>
                  </button>

                  <div style={{
                    marginTop: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    fontSize: '0.74rem',
                    color: '#94A3B8',
                    flexWrap: 'wrap',
                    textAlign: 'center'
                  }}>
                    <ShieldCheck size={13} color="#10B981" />
                    <span>
                      Phone numbers, emails & OTPs are auto-hidden before AI • No WhatsApp/Insta password needed
                    </span>
                  </div>
                </>
              )}
            </div>
          ) : (
            /* =========================================================
               VIEW B: CONTINUATION MODE (Conversation Thread Active)
               ========================================================= */
            <div className="conversation-thread-flow">
              {/* Header with Fresh Chat button */}
              <div className="thread-flow-header">
                <div className="thread-title-group">
                  <MessageSquare size={16} color="#818CF8" />
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#FFFFFF' }}>
                    {activeChat?.name ? `${activeChat.name} — Chat Flow` : 'Conversation History (Chat Flow)'}
                  </span>
                </div>
                <button
                  type="button"
                  className="thread-fresh-btn"
                  onClick={handleStartFreshChat}
                >
                  <RotateCcw size={13} />
                  <span>Start Fresh Chat</span>
                </button>
              </div>

              {/* Visual Chat Thread Bubbles */}
              <div className="chat-thread-bubbles-container">
                {conversationHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`chat-bubble-row ${item.sender === 'them' ? 'them-row' : 'you-row'}`}
                  >
                    <div className={`chat-bubble ${item.sender === 'them' ? 'them-bubble' : 'you-bubble'}`}>
                      <div className="bubble-sender-name">
                        {item.sender === 'them' ? '💬 They said:' : '✨ You replied:'}
                      </div>
                      <div className="bubble-text">"{item.text}"</div>
                    </div>
                  </div>
                ))}

                {/* Live bubble showing the new message typed into "What Did They Reply Next?" */}
                {nextIncomingMessage.trim() && (
                  <div className="chat-bubble-row them-row">
                    <div
                      className="chat-bubble them-bubble"
                      style={{ border: '1px solid rgba(56, 189, 248, 0.5)' }}
                    >
                      <div className="bubble-sender-name" style={{ color: '#7DD3FC' }}>
                        💬 They replied next (Current):
                      </div>
                      <div className="bubble-text">"{nextIncomingMessage.trim()}"</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Follow-up Question Inputs */}
              <div className="followup-box-wrapper">
                <div className="simple-input-label-row">
                  <label htmlFor="next-incoming-input" className="simple-field-label">
                    What Did They Reply Next?
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <VoiceMicButton
                      onTranscript={(text) => setNextIncomingMessage(prev => (prev ? `${prev} ${text}` : text))}
                      onNotify={onCopied}
                      label="Bol ke likhein"
                    />
                    {nextIncomingMessage && (
                      <button
                        type="button"
                        className="simple-clear-btn"
                        onClick={() => setNextIncomingMessage('')}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="simple-textarea-wrapper">
                  <textarea
                    id="next-incoming-input"
                    className="simple-textarea"
                    rows={2}
                    value={nextIncomingMessage}
                    onChange={(e) => {
                      setNextIncomingMessage(e.target.value);
                      if (decodedExplanation) setDecodedExplanation(null);
                    }}
                    placeholder="What did they say next? (e.g., 'Haha dinner sounds great! Where should we go?', 'What time works for you?')"
                  />
                </div>

                {/* 🔍 Decoder / Explain in Hindi for Continuation Turn */}
                {nextIncomingMessage.trim() && (
                  <div style={{ marginTop: '8px', marginBottom: '4px' }}>
                    {!decodedExplanation ? (
                      <button
                        type="button"
                        onClick={() => handleDecodeMessage(nextIncomingMessage)}
                        disabled={isDecoding}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '5px 12px',
                          borderRadius: '7px',
                          background: 'rgba(99, 102, 241, 0.12)',
                          color: '#A5B4FC',
                          border: '1px solid rgba(99, 102, 241, 0.3)',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          cursor: isDecoding ? 'wait' : 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <HelpCircle size={14} color="#818CF8" />
                        <span>{isDecoding ? 'Decoding meaning in Hindi...' : '🔍 Iska matlab samjho (Explain in Hindi)'}</span>
                      </button>
                    ) : (
                      <div style={{
                        background: 'rgba(15, 23, 42, 0.85)',
                        border: '1px solid rgba(99, 102, 241, 0.35)',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        fontSize: '0.82rem',
                        color: '#E2E8F0',
                        lineHeight: 1.5,
                        boxShadow: '0 4px 16px rgba(0,0,0,0.25)'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontWeight: 700, color: '#A5B4FC', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Lightbulb size={14} color="#FBBF24" /> Message Breakdown
                            </span>
                            <span style={{
                              background: '#312E81',
                              color: '#C7D2FE',
                              padding: '2px 8px',
                              borderRadius: '9999px',
                              fontSize: '0.72rem',
                              fontWeight: 600
                            }}>
                              {decodedExplanation.detectedTone}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setDecodedExplanation(null)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#94A3B8',
                              cursor: 'pointer',
                              fontSize: '0.75rem',
                              padding: '2px 6px'
                            }}
                          >
                            ✕ Close
                          </button>
                        </div>
                        <div style={{ marginBottom: '6px' }}>
                          <strong style={{ color: '#FCD34D' }}>Asli Matlab: </strong>
                          <span>{decodedExplanation.meaningInHindi}</span>
                        </div>
                        {decodedExplanation.vibeNote && (
                          <div style={{ marginBottom: '6px', color: '#CBD5E1', fontSize: '0.78rem' }}>
                            <strong style={{ color: '#67E8F9' }}>Vibe Check: </strong>
                            <span>{decodedExplanation.vibeNote}</span>
                          </div>
                        )}
                        {decodedExplanation.suggestedAction && (
                          <div style={{ color: '#6EE7B7', fontSize: '0.78rem' }}>
                            <strong style={{ color: '#34D399' }}>💡 Best Way to Reply: </strong>
                            <span>{decodedExplanation.suggestedAction}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Optional Intent for Next Reply */}
                <div className="simple-input-label-row" style={{ marginTop: '12px' }}>
                  <label htmlFor="next-intent-input" className="simple-field-label">
                    What Do You Want to Say Next? <span className="optional-tag">Optional</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <VoiceMicButton
                      onTranscript={(text) => setNextUserIntent(prev => (prev ? `${prev} ${text}` : text))}
                      onNotify={onCopied}
                      label="Bol ke btao 🎤"
                    />
                    {nextUserIntent && (
                      <button
                        type="button"
                        className="simple-clear-btn"
                        onClick={() => setNextUserIntent('')}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="simple-textarea-wrapper">
                  <textarea
                    id="next-intent-input"
                    className="simple-textarea optional-input"
                    rows={2}
                    value={nextUserIntent}
                    onChange={(e) => setNextUserIntent(e.target.value)}
                    placeholder="Your next thought (e.g., 'Suggest a rooftop cafe', 'Confirm 8 PM')... Or leave blank to auto-generate!"
                  />
                </div>

                {/* Mandatory Answer Basis Selector for Next Turn */}
                <div style={{
                  marginTop: '12px',
                  padding: '10px 12px',
                  background: basisError ? 'rgba(239, 68, 68, 0.1)' : 'rgba(15, 23, 42, 0.55)',
                  border: basisError ? '1px solid rgba(239, 68, 68, 0.75)' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: basisError ? '#FCA5A5' : '#E2E8F0' }}>
                      Next answer kis base par dena hai? <span style={{ color: '#F472B6' }}>* (Select karna zaroori hai)</span>
                    </span>
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      {SUPPORTED_REPLY_LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => handleSelectLanguage(l.code)}
                          style={{
                            padding: '3px 9px',
                            borderRadius: '9999px',
                            border: outputLang === l.code ? '1px solid #818CF8' : '1px solid rgba(148, 163, 184, 0.22)',
                            background: outputLang === l.code ? 'rgba(99, 102, 241, 0.28)' : 'rgba(15, 23, 42, 0.6)',
                            color: outputLang === l.code ? '#FFFFFF' : '#94A3B8',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {l.flag} {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {vibes.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => handleSelectVibe(v.id)}
                        style={{
                          padding: '5px 10px',
                          borderRadius: '9999px',
                          border: replyVibe === v.id ? '1px solid #A855F7' : '1px solid rgba(148, 163, 184, 0.2)',
                          background: replyVibe === v.id ? 'rgba(168, 85, 247, 0.25)' : 'rgba(15, 23, 42, 0.55)',
                          color: replyVibe === v.id ? '#FFFFFF' : '#CBD5E1',
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        {v.emoji} {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Button to Generate Next Reply */}
                <button
                  type="button"
                  className="simple-generate-btn"
                  onClick={() => handleGenerateNextTurn(0)}
                  disabled={isGenerating}
                  style={{
                    marginTop: '12px',
                    background: replyVibe === 'roast' ? 'linear-gradient(135deg, #EF4444 0%, #F59E0B 100%)' : undefined,
                    boxShadow: replyVibe === 'roast' ? '0 4px 15px rgba(239, 68, 68, 0.4)' : undefined
                  }}
                >
                  {replyVibe === 'roast' ? <Flame size={18} /> : <Sparkles size={18} />}
                  <span>
                    {isGenerating
                      ? (replyVibe === 'roast' ? 'Generating next savage roast... 🔥' : 'Reading psychology & generating...')
                      : (replyVibe === 'roast' ? '🔥 Generate Next Savage Comeback' : '🧠 Psychology & Next Reply Banao')}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* =========================================================
              INLINE MIND READING, FEELINGS & WHAT TO SAY NEXT (Right below chatbox)
              ========================================================= */}
          <div style={{
            marginTop: '14px',
            padding: '13px 15px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(99, 102, 241, 0.12) 100%)',
            border: '1px solid rgba(56, 189, 248, 0.32)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
                <Brain size={16} color="#38BDF8" />
                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#E0F2FE' }}>
                  🧠 Mind Reading &amp; Aapki Feeling
                </span>
                {psychologyInsight?.moodTag && (
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '9999px',
                    background: 'rgba(15, 23, 42, 0.8)',
                    border: '1px solid rgba(56, 189, 248, 0.45)',
                    color: '#7DD3FC'
                  }}>
                    {psychologyInsight.moodTag}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={isReadingMind}
                onClick={() => handleQuickMindRead()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 11px',
                  borderRadius: '9999px',
                  border: '1px solid rgba(56, 189, 248, 0.48)',
                  background: 'rgba(6, 182, 212, 0.18)',
                  color: '#E0F2FE',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: isReadingMind ? 'wait' : 'pointer'
                }}
                title="Unke mann me kya chal raha hai aur aage kya kehna chahiye check karein"
              >
                <Sparkles size={12} color="#38BDF8" />
                <span>{isReadingMind ? 'Reading Mind...' : '🔍 Read Their Mind'}</span>
              </button>
            </div>

            {/* Compact Feeling Selector */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '5px', marginTop: '8px' }}>
              <span style={{ fontSize: '0.73rem', color: '#94A3B8', fontWeight: 600, marginRight: '2px' }}>
                Aapki feeling:
              </span>
              {INLINE_USER_FEELINGS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setUserFeeling(f.id)}
                  style={{
                    padding: '3px 9px',
                    borderRadius: '9999px',
                    border: userFeeling === f.id ? '1px solid #FBBF24' : '1px solid rgba(148, 163, 184, 0.2)',
                    background: userFeeling === f.id ? 'rgba(245, 158, 11, 0.2)' : 'rgba(15, 23, 42, 0.55)',
                    color: userFeeling === f.id ? '#FEF3C7' : '#CBD5E1',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Mind Reading Output: Interest Meter + What's in their mind + Feeling guidance + Share Vibe Card */}
            {psychologyInsight ? (
              <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {/* Interest & Red-Flag Meter */}
                {Number.isFinite(Number(psychologyInsight.interestScore)) && (() => {
                  const score = Math.max(0, Math.min(100, Math.round(Number(psychologyInsight.interestScore))));
                  const meterColor = score >= 70 ? '#10B981' : score >= 45 ? '#F59E0B' : '#EF4444';
                  const scoreBadge = score >= 70 ? `💚 ${score}% Interested` : score >= 45 ? `🟡 ${score}% Mixed Signals` : `🔴 ${score}% Dry / Low Effort`;
                  return (
                    <div style={{
                      padding: '9px 11px',
                      borderRadius: '10px',
                      background: 'rgba(15, 23, 42, 0.72)',
                      border: '1px solid rgba(56, 189, 248, 0.25)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: meterColor }}>
                            {scoreBadge}
                          </span>
                          {psychologyInsight.effortBalance && (
                            <span style={{
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              padding: '2px 7px',
                              borderRadius: '9999px',
                              background: 'rgba(148, 163, 184, 0.14)',
                              color: '#CBD5E1'
                            }}>
                              {psychologyInsight.effortBalance}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setStoryCardData({
                            incomingMessage: (isContinuingChat ? nextIncomingMessage : receivedMessage) || conversationHistory.slice(-1)[0]?.text || '',
                            replyText: smartReplies?.[psychologyInsight.bestPickIndex || 0]?.text || smartReplies?.[0]?.text || psychologyInsight.suggestedMove || '',
                            replyTag: smartReplies?.[psychologyInsight.bestPickIndex || 0]?.tag || psychologyInsight.moodTag || 'Mind Read',
                            tone: replyVibe || 'friendly',
                            interestScore: score,
                            mindRead: psychologyInsight.whatTheyThink,
                            signalFlag: psychologyInsight.signalFlag || ''
                          })}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '3px 9px',
                            borderRadius: '9999px',
                            border: '1px solid rgba(245, 158, 11, 0.42)',
                            background: 'rgba(245, 158, 11, 0.14)',
                            color: '#FDE68A',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                          title="Generate anonymous Vibe & Mind Read PNG card to share"
                        >
                          <ImageIcon size={12} />
                          <span>📸 Share Vibe Card</span>
                        </button>
                      </div>

                      <div style={{ width: '100%', height: '6px', borderRadius: '9999px', background: 'rgba(148, 163, 184, 0.18)', overflow: 'hidden' }}>
                        <div style={{ width: `${Math.max(8, score)}%`, height: '100%', background: meterColor, borderRadius: '9999px' }} />
                      </div>

                      {psychologyInsight.signalFlag && (
                        <div style={{ fontSize: '0.74rem', color: '#CBD5E1' }}>
                          {psychologyInsight.signalFlag}
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div style={{ fontSize: '0.84rem', color: '#F1F5F9', lineHeight: 1.5 }}>
                  <strong style={{ color: '#7DD3FC' }}>🧠 Unke mann me kya chal raha hai: </strong>
                  <span>{psychologyInsight.whatTheyThink}</span>
                </div>

                {(psychologyInsight.feelingNote || psychologyInsight.suggestedMove) && (
                  <div style={{ fontSize: '0.81rem', color: '#FEF3C7', lineHeight: 1.45 }}>
                    <strong style={{ color: '#FBBF24' }}>💛 Aapki Feeling &amp; Move: </strong>
                    <span>{psychologyInsight.feelingNote || psychologyInsight.suggestedMove}</span>
                  </div>
                )}

                {Array.isArray(psychologyInsight.whatToSayNext) && psychologyInsight.whatToSayNext.length > 0 && (
                  <div style={{ marginTop: '2px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6EE7B7', marginBottom: '5px' }}>
                      💬 Aage tum ko ab kya kehna hai? <span style={{ fontWeight: 400, color: '#94A3B8' }}>(Click karke reply me use karein)</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {psychologyInsight.whatToSayNext.map((idea, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleUseWhatToSayIdea(idea)}
                          style={{
                            textAlign: 'left',
                            padding: '5px 10px',
                            borderRadius: '8px',
                            border: '1px solid rgba(16, 185, 129, 0.35)',
                            background: 'rgba(16, 185, 129, 0.12)',
                            color: '#D1FAE5',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          💡 {idea}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ marginTop: '8px', fontSize: '0.76rem', color: '#94A3B8', lineHeight: 1.4 }}>
                Upar message daal kar <strong>🔍 Read Their Mind</strong> dabayein ya seedha reply generate karein — yahin neeche dikhega ki samne wale ke mann me kya chal raha hai aur aage kya kehna chahiye.
              </div>
            )}
          </div>

          {/* =========================================================
              SMART REPLIES RESULTS LIST (Only shown after Generate)
              ========================================================= */}
          {hasGenerated && smartReplies && smartReplies.length > 0 && (
            <div className="simple-results-section">

              <div className="simple-results-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={16} color="#10B981" />
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#FFFFFF' }}>
                    Choose Your Best Reply:
                  </span>
                </div>
                <button
                  type="button"
                  className="simple-refresh-btn"
                  onClick={() => isContinuingChat ? handleGenerateNextTurn(variationOffset + 1) : handleGenerate(variationOffset + 1)}
                  title="Shuffle more variations"
                >
                  <RefreshCw size={13} />
                  <span>More Variations</span>
                </button>
              </div>

              <div className="simple-replies-list">
                {smartReplies.map((reply, index) => (
                  <div key={index} className="simple-reply-card" style={reply.isBestPick ? { borderColor: 'rgba(16, 185, 129, 0.55)', boxShadow: '0 0 18px rgba(16, 185, 129, 0.14)' } : undefined}>
                    <div className="reply-card-top">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {reply.isBestPick && (
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: '9999px',
                            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                            color: '#FFFFFF'
                          }}>
                            ⭐ Best Psychological Pick
                          </span>
                        )}
                        <span className="reply-tag-badge">
                          {reply.tag || `Option ${index + 1}`}
                        </span>
                        <span className="reply-regional-badge">
                          {reply.regionalBadge || `${activeRegionalMeta?.emoji} ${activeRegionalMeta?.label}`}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="reply-lang-badge">
                          {outputLang === 'hi_latn' ? '🇮🇳 Hinglish' : outputLang === 'hi' ? '🕉️ हिंदी' : '🇬🇧 English'}
                        </span>
                      </div>
                    </div>

                    <div className="reply-content-text">
                      "{reply.text}"
                    </div>

                    {/* 💡 Hindi Meaning Subtext for Confidence */}
                    {reply.meaning && (
                      <div style={{
                        marginTop: '8px',
                        padding: '8px 11px',
                        borderRadius: '7px',
                        background: 'rgba(245, 158, 11, 0.08)',
                        border: '1px solid rgba(245, 158, 11, 0.25)',
                        fontSize: '0.8rem',
                        color: '#E2E8F0',
                        lineHeight: 1.45,
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: '6px'
                      }}>
                        <span style={{ color: '#F59E0B', fontWeight: 700, shrink: 0 }}>💡 Meaning:</span>
                        <span style={{ color: '#E2E8F0', fontStyle: 'italic' }}>{reply.meaning}</span>
                      </div>
                    )}

                    {/* ⚡ 1-Tap Reply Tweaks */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px', marginBottom: '4px' }}>
                      {[
                        { id: 'shorter', label: '⚡ Chhota Karo', icon: <Zap size={12} /> },
                        { id: 'spicier', label: replyVibe === 'flirty' ? '🌶️ Aur Flirty' : '🌶️ Aur Savage', icon: <Flame size={12} /> },
                        { id: 'polite', label: '🙏 Thoda Soft', icon: <HeartHandshake size={12} /> }
                      ].map(tw => (
                        <button
                          key={tw.id}
                          type="button"
                          disabled={Boolean(tweakingState[index])}
                          onClick={() => handleTweakReply(index, tw.id)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 10px',
                            borderRadius: '9999px',
                            border: '1px solid rgba(148, 163, 184, 0.22)',
                            background: 'rgba(15, 23, 42, 0.65)',
                            color: '#CBD5E1',
                            fontSize: '0.73rem',
                            fontWeight: 600,
                            cursor: tweakingState[index] ? 'wait' : 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {tw.icon}
                          <span>{tweakingState[index] === tw.id ? 'Updating...' : tw.label}</span>
                        </button>
                      ))}
                      {reply.originalBackup && (
                        <button
                          type="button"
                          onClick={() => handleUndoTweak(index)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 10px',
                            borderRadius: '9999px',
                            border: '1px solid rgba(99, 102, 241, 0.35)',
                            background: 'rgba(99, 102, 241, 0.14)',
                            color: '#A5B4FC',
                            fontSize: '0.73rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          <RotateCcw size={11} />
                          <span>Undo</span>
                        </button>
                      )}
                    </div>

                    {/* Primary Action Row: Copy, WhatsApp, Insta DM */}
                    <div className="reply-card-bottom-actions" style={{ marginTop: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: 1 }}>
                        <button
                          type="button"
                          className={`simple-copy-btn ${copiedIndex === index ? 'copied' : ''}`}
                          onClick={() => copyReplyText(reply.text, index)}
                        >
                          {copiedIndex === index ? (
                            <>
                              <Check size={16} />
                              <span>✓ Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={16} />
                              <span>Copy Reply</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShareReplyToWhatsApp(reply.text)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid rgba(37, 211, 102, 0.35)',
                            background: 'rgba(37, 211, 102, 0.14)',
                            color: '#4ADE80',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                          title="Send on WhatsApp as normal text"
                        >
                          <MessageCircle size={14} />
                          <span>WhatsApp</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShareReplyToInstagram(reply.text)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid rgba(236, 72, 153, 0.38)',
                            background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.16) 0%, rgba(168, 85, 247, 0.16) 100%)',
                            color: '#F472B6',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                          title="Copy text & open Instagram DMs"
                        >
                          <Send size={14} />
                          <span>Insta DM</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        className="reply-sent-continue-btn"
                        onClick={() => handleSelectReplyAsSent(reply.text)}
                        title="Keep chatting from this reply"
                      >
                        <span>Continue Chat ➔</span>
                      </button>
                    </div>

                    {/* Quiet Secondary Tools Row */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap',
                      marginTop: '10px',
                      paddingTop: '8px',
                      borderTop: '1px solid rgba(255, 255, 255, 0.06)'
                    }}>
                      <button
                        type="button"
                        onClick={() => setStoryCardData({
                          incomingMessage: isContinuingChat ? nextIncomingMessage : receivedMessage,
                          replyText: reply.text,
                          replyTag: reply.tag || 'Smart Reply',
                          tone: replyVibe
                        })}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: 'transparent',
                          border: 'none',
                          color: '#FBBF24',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: '2px 4px'
                        }}
                      >
                        <ImageIcon size={13} />
                        <span>Story Card</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSaveReply(reply)}
                        disabled={savedRepliesList.some(r => r.text === reply.text)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: 'transparent',
                          border: 'none',
                          color: savedRepliesList.some(r => r.text === reply.text) ? '#FBBF24' : '#94A3B8',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          cursor: savedRepliesList.some(r => r.text === reply.text) ? 'default' : 'pointer',
                          padding: '2px 4px'
                        }}
                      >
                        <Star
                          size={13}
                          fill={savedRepliesList.some(r => r.text === reply.text) ? '#FBBF24' : 'none'}
                          color={savedRepliesList.some(r => r.text === reply.text) ? '#FBBF24' : 'currentColor'}
                        />
                        <span>
                          {savingText === reply.text
                            ? 'Saving...'
                            : savedRepliesList.some(r => r.text === reply.text)
                              ? 'Saved'
                              : 'Save'}
                        </span>
                      </button>

                      {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                        <button
                          type="button"
                          onClick={() => handleNativeShareReply(reply.text, index)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'transparent',
                            border: 'none',
                            color: '#38BDF8',
                            fontSize: '0.76rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: '2px 4px'
                          }}
                        >
                          <Share2 size={13} />
                          <span>Share</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* =========================================================
          SAVED REPLIES MODAL
          ========================================================= */}
      {isSavedModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsSavedModalOpen(false)}>
          <div
            className="auth-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '620px',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              padding: '24px'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Star size={18} fill="#FBBF24" color="#FBBF24" />
                  <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#F8FAFC', fontWeight: 700 }}>
                    Saved Replies Collection
                  </h3>
                  <span style={{
                    fontSize: '0.72rem',
                    background: 'rgba(245, 158, 11, 0.2)',
                    color: '#FBBF24',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontWeight: 700
                  }}>
                    {savedRepliesList.length} Saved
                  </span>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#94A3B8' }}>
                  Saved reply collection • Ready to reuse across any conversation
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsSavedModalOpen(false)}
                style={{ position: 'static' }}
              >
                <X size={18} />
              </button>
            </div>

            {/* List or Empty State */}
            <div style={{
              overflowY: 'auto',
              flex: 1,
              paddingRight: '4px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              {savedRepliesList.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '48px 20px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '12px',
                  border: '1px dashed rgba(255, 255, 255, 0.1)'
                }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'rgba(245, 158, 11, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px'
                  }}>
                    <Star size={24} color="#FBBF24" />
                  </div>
                  <h4 style={{ color: '#F1F5F9', margin: '0 0 6px', fontSize: '0.95rem' }}>
                    No Saved Replies Yet
                  </h4>
                  <p style={{ color: '#94A3B8', fontSize: '0.82rem', margin: 0, maxWidth: '340px', marginInline: 'auto' }}>
                    When you generate replies, click the <strong>⭐ Save</strong> button below any card to save your favorite replies here for quick reuse!
                  </p>
                </div>
              ) : (
                savedRepliesList.map((item, idx) => (
                  <div
                    key={item._id || idx}
                    style={{
                      background: 'rgba(255, 255, 255, 0.035)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '12px',
                      padding: '14px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      transition: 'border-color 0.15s ease'
                    }}
                  >
                    {/* Top Meta Row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        {item.personName && (
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: '4px',
                            background: 'rgba(99, 102, 241, 0.2)',
                            color: '#A5B4FC'
                          }}>
                            👤 {item.personName}
                          </span>
                        )}
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          padding: '2px 7px',
                          borderRadius: '4px',
                          background: 'rgba(236, 72, 153, 0.15)',
                          color: '#F472B6'
                        }}>
                          {item.tag || 'Smart Reply'}
                        </span>
                        {item.tone && (
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 500,
                            padding: '2px 7px',
                            borderRadius: '4px',
                            background: 'rgba(255, 255, 255, 0.06)',
                            color: '#CBD5E1'
                          }}>
                            {getToneEmoji(item.tone)} {item.tone}
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.7rem', color: '#64748B' }}>
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Saved'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteSavedReply(item._id, item.text)}
                          title="Delete from saved collection"
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#94A3B8',
                            cursor: 'pointer',
                            padding: '3px',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'color 0.15s ease'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = '#F87171'}
                          onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Context (if any) */}
                    {item.incomingMessage && (
                      <div style={{
                        fontSize: '0.76rem',
                        color: '#94A3B8',
                        fontStyle: 'italic',
                        background: 'rgba(0,0,0,0.25)',
                        padding: '4px 8px',
                        borderRadius: '6px'
                      }}>
                        💬 Unka message: "{item.incomingMessage}"
                      </div>
                    )}

                    {/* Reply Text */}
                    <div style={{
                      fontSize: '0.92rem',
                      color: '#F1F5F9',
                      lineHeight: '1.45',
                      fontWeight: 500
                    }}>
                      "{item.text}"
                    </div>

                    {/* Bottom Actions */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => handleCopySavedItem(item.text, item._id || idx)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          background: savedCopiedId === (item._id || idx) ? '#10B981' : 'rgba(255, 255, 255, 0.06)',
                          color: '#FFFFFF',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {savedCopiedId === (item._id || idx) ? (
                          <>
                            <Check size={13} />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleSelectReplyAsSent(item.text);
                          setIsSavedModalOpen(false);
                          if (onCopied) onCopied('Reply selected for chat! 🚀');
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: 'none',
                          background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                          color: '#FFFFFF',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                        title="Use this reply in active chat thread"
                      >
                        <span>Use in Chat ➔</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Shareable Story Card Modal */}
      <StoryCardModal
        cardData={storyCardData}
        onClose={() => setStoryCardData(null)}
        triggerToast={onCopied}
      />
    </div>
  );
}
