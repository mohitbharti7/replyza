import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini Client & Daily Global Cap Guard
let genAI = null;
let dailyCallCounter = { date: '', count: 0 };

function withTimeout(promise, ms = 12000, label = 'Gemini') {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timeout after ${ms}ms`)), ms)
    )
  ]);
}

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function isWithinDailyAiCap() {
  const maxDaily = Number(process.env.MAX_DAILY_AI_CALLS || 5000);
  if (!Number.isFinite(maxDaily) || maxDaily <= 0) return true;
  const today = getTodayKey();
  if (dailyCallCounter.date !== today) {
    dailyCallCounter = { date: today, count: 0 };
  }
  if (dailyCallCounter.count >= maxDaily) {
    console.warn(`⚠️ [GeminiService] Global daily AI cap (${maxDaily}) reached — serving smart fallback.`);
    return false;
  }
  dailyCallCounter.count += 1;
  return true;
}

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  if (!isWithinDailyAiCap()) {
    return null;
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(apiKey.trim());
  }
  return genAI;
}

// Regional Nuance Guidelines (Hindi / Hinglish — subtle tone only, never force unrelated city clichés)
const REGIONAL_GUIDELINES = {
  delhi: 'Vibe: Confident, witty, warm urban North Indian chat tone (subtle, never force fake slang).',
  kashmir: 'Vibe: Gentle, warm, respectful, calm and poetic warmth.',
  punjab: 'Vibe: Warm-hearted, lively, affectionate and cheerful energy.',
  mumbai: 'Vibe: Chill, sorted, quick-witted and breezy conversational tone.',
  bangalore: 'Vibe: Relaxed, modern, warm and thoughtful vibe.',
  lucknow: 'Vibe: Courteous wit, sweet charm and respectful warmth.',
  kolkata: 'Vibe: Sweet, thoughtful, gentle and warm conversational touch.',
  all_india: 'Vibe: Modern, natural pan-India WhatsApp/Instagram chat rhythm — effortless and relatable.'
};

// Regional Nuance Guidelines for Pure English (Zero Hindi words, natural contemporary English)
const REGIONAL_GUIDELINES_EN = {
  delhi: 'Vibe: Confident, witty, warm contemporary urban English without forced slang. 100% in natural English without any Hindi words.',
  kashmir: 'Vibe: Gentle, warm, respectful and thoughtful English. 100% in natural English without any Hindi words.',
  punjab: 'Vibe: High-spirited, warm, affectionate and cheerful English. 100% in natural English without any Hindi words.',
  mumbai: 'Vibe: Chill, breezy, quick-witted contemporary English. 100% in natural English without any Hindi words.',
  bangalore: 'Vibe: Relaxed, modern, thoughtful English. 100% in natural English without any Hindi words.',
  lucknow: 'Vibe: Courteous wit, graceful charm and polite warmth. 100% in natural English without any Hindi words.',
  kolkata: 'Vibe: Sweet, cultured, gentle conversational English. 100% in natural English without any Hindi words.',
  all_india: 'Vibe: Contemporary pan-India casual chat rhythm, natural, friendly and relatable. 100% in natural English without any Hindi words.'
};

/**
 * Light whitespace cleanup only — preserve natural readable spelling instead of mangling words.
 */
function applyChatContractions(text) {
  if (!text) return text;
  return String(text).replace(/\s+/g, ' ').trim();
}

/**
 * Context-aware Fallback Generator if Gemini AI is temporarily unreachable
 */
function generateFallbackReplies({ incomingMessage = '', userIntent = '', tone = 'friendly', regionalVibe = 'delhi', language = 'hi_latn', textStyle = 'natural_slang' }) {
  const isEnglish = language === 'en';
  const isHindi = language === 'hi';
  const cleanIncoming = incomingMessage.trim();
  const cleanIntent = userIntent.trim();

  let replies = [];

  if (cleanIntent) {
    // If the user specified what they want to say, reflect that intent directly!
    if (isEnglish) {
      if (tone === 'flirty') {
        replies = [
          { text: `${cleanIntent} 😉`, tag: 'Charming & Direct' },
          { text: `Honestly? ${cleanIntent} ✨`, tag: 'Confident' },
          { text: `Just so you know: ${cleanIntent} 😜`, tag: 'Playful' }
        ];
      } else if (tone === 'professional') {
        replies = [
          { text: `Regarding this: ${cleanIntent}. Please let me know if this works.`, tag: 'Crisp & Professional' },
          { text: `Understood. ${cleanIntent}. Thanks for your patience.`, tag: 'Courteous' },
          { text: `Noted. ${cleanIntent}.`, tag: 'Direct' }
        ];
      } else if (tone === 'funny' || tone === 'kalesh') {
        replies = [
          { text: `Plot twist: ${cleanIntent} 😂`, tag: 'Witty Burn' },
          { text: `Real talk though — ${cleanIntent} 😜`, tag: 'Savage Clapback' },
          { text: `${cleanIntent} (and no, I will not take it back haha)`, tag: 'Mic Drop' }
        ];
      } else {
        replies = [
          { text: `${cleanIntent} 😊`, tag: 'Friendly' },
          { text: `Hey, just wanted to say: ${cleanIntent}`, tag: 'Warm & Casual' },
          { text: `Got it! ${cleanIntent}`, tag: 'Direct' }
        ];
      }
    } else if (isHindi) {
      replies = [
        { text: `${cleanIntent} ✨`, tag: 'सहज' },
        { text: `सच कहूँ तो: ${cleanIntent}`, tag: 'स्पष्ट' },
        { text: `हाँ, ${cleanIntent}`, tag: 'सकारात्मक' }
      ];
    } else {
      // Hinglish
      if (tone === 'flirty') {
        replies = [
          { text: `${cleanIntent} 😉`, tag: 'Charming' },
          { text: `Sach bolu toh, ${cleanIntent} ✨`, tag: 'Confident' },
          { text: `Waise ek baat bolu? ${cleanIntent} 😜`, tag: 'Playful' }
        ];
      } else if (tone === 'professional') {
        replies = [
          { text: `${cleanIntent}. Kripya bataiye agar koi update chahiye.`, tag: 'Crisp & Polite' },
          { text: `Noted. ${cleanIntent}. Shukriya.`, tag: 'Formal' },
          { text: `Sure, ${cleanIntent}.`, tag: 'Direct' }
        ];
      } else if (tone === 'funny' || tone === 'kalesh') {
        replies = [
          { text: `Plot twist: ${cleanIntent} 😂`, tag: 'Kalesh Burn' },
          { text: `Kahani me naya twist: ${cleanIntent} 😜`, tag: 'Savage Roast' },
          { text: `${cleanIntent} (ab bolo kya kahenge aap haha)`, tag: 'Mic Drop' }
        ];
      } else {
        replies = [
          { text: `${cleanIntent} 😊`, tag: 'Friendly' },
          { text: `Haan, ${cleanIntent}. Btao kaisa laga?`, tag: 'Casual' },
          { text: `Sorted h! ${cleanIntent}`, tag: 'Direct' }
        ];
      }
    }
  } else {
    // If no intent, respond relevantly to the incoming message tone
    if (isEnglish) {
      if (tone === 'flirty' || tone === 'feeling') {
        replies = [
          { text: `That really means a lot — glad you shared this with me ❤️`, tag: 'Warm & Heartfelt' },
          { text: `Honestly, I appreciate how genuine you are ✨`, tag: 'Emotionally Connected' },
          { text: `Always here for you — tell me how you’re feeling about it 😊`, tag: 'Caring' }
        ];
      } else if (tone === 'logic') {
        replies = [
          { text: `Got it. Let’s look at the practical details and decide the clearest next step.`, tag: 'Clear & Logical' },
          { text: `Makes sense — can you share the exact time/details so we can plan properly?`, tag: 'Practical' },
          { text: `Noted. Let’s keep it simple and confirm what works best for both of us.`, tag: 'Sensible' }
        ];
      } else if (tone === 'roast' || tone === 'kalesh') {
        replies = [
          { text: `Bold of you to assume that works on me 😉🔥`, tag: 'Calm Burn' },
          { text: `Respect goes both ways — let’s keep that energy consistent.`, tag: 'Firm Boundary' },
          { text: `Nice try, though I prefer straight talk over mixed signals 😎`, tag: 'Mic Drop' }
        ];
      } else if (tone === 'professional') {
        replies = [
          { text: `Thank you for the update. I have noted this and will revert shortly.`, tag: 'Crisp & Polite' },
          { text: `Received, thanks. Let's align on next steps at your earliest convenience.`, tag: 'Formal' },
          { text: `Understood, thanks for keeping me in the loop.`, tag: 'Direct' }
        ];
      } else if (tone === 'funny') {
        replies = [
          { text: `Haha wait, did you really just say that? 😂`, tag: 'Humorous' },
          { text: `I was not ready for this level of unexpected energy today haha! 😜`, tag: 'Witty' },
          { text: `10/10 for the drama, honestly! 😂`, tag: 'Teasing' }
        ];
      } else {
        replies = [
          { text: `Hey! That sounds great, tell me more about it 😊`, tag: 'Warm' },
          { text: `Got your message! How is everything else going with you?`, tag: 'Casual' },
          { text: `Totally with you on this. Let me know what you think!`, tag: 'Direct' }
        ];
      }
    } else if (isHindi) {
      replies = [
        { text: `आपका संदेश देखकर बहुत अच्छा लगा! ✨`, tag: 'उत्साही' },
        { text: `हाँ बिल्कुल, इस बारे में और बताइए।`, tag: 'सहज' },
        { text: `समझ गया, आगे क्या योजना है?`, tag: 'स्पष्ट' }
      ];
    } else {
      // Hinglish
      if (tone === 'flirty' || tone === 'feeling') {
        replies = [
          { text: `Aapki baat dil ko lagi sach me, thank you share krne ke liye ❤️`, tag: 'Dil Se' },
          { text: `Achha laga sun kr — mere liye ye matter krta h ✨`, tag: 'Warm & Caring' },
          { text: `Main samajh rha hu, hum ispe aaram se baat kr sakte h 😊`, tag: 'Empathetic' }
        ];
      } else if (tone === 'logic') {
        replies = [
          { text: `Samajh gaya — seedha practical baat krein toh best option kya rahega?`, tag: 'Clear & Logical' },
          { text: `Point valid h, bas exact time/details confirm kr do taaki clarity rhe.`, tag: 'Practical' },
          { text: `Thik h, bina confusion ke jo sabse sensible step ho wahi lete h.`, tag: 'Direct & Sensible' }
        ];
      } else if (tone === 'roast' || tone === 'kalesh') {
        replies = [
          { text: `Itna attitude kaha se laate ho bhai, thoda humble bhi ho jao 😂🔥`, tag: 'Savage Roast' },
          { text: `Seedhi baat: respect doge toh milegi, faltu drama nhi chahiye 😎`, tag: 'Firm Stand' },
          { text: `Waah, logic ne toh aaj chhutti le li lagta h 😜🔥`, tag: 'Mic Drop' }
        ];
      } else if (tone === 'professional') {
        replies = [
          { text: `Shukriya, message mil gaya. Main jald hi is par revert krta hu.`, tag: 'Crisp & Polite' },
          { text: `Noted, update ke liye dhanyawad. Agle steps schedule krte h.`, tag: 'Formal' },
          { text: `Haan theek h, I will review and update you soon.`, tag: 'Direct' }
        ];
      } else if (tone === 'funny') {
        replies = [
          { text: `Haha ye padh ke hasi ruk hi nhi rhi 😂`, tag: 'Humorous' },
          { text: `Itna unexpected message? Popcorn leke baithna padega ab 😜`, tag: 'Witty' },
          { text: `10 out of 10 for the suspense boss 😂`, tag: 'Teasing' }
        ];
      } else {
        replies = [
          { text: `Bhot badiya! Aur btao kya chal rha h aaj kal? 😊`, tag: 'Warm' },
          { text: `Arey sahi h! Aur aage ka kya plan h?`, tag: 'Casual' },
          { text: `Got it! Sab sorted h, tension mat lo ✨`, tag: 'Direct' }
        ];
      }
    }
  }

  const mappedReplies = replies.map((r, idx) => ({
    text: applyChatContractions(r.text, language, textStyle),
    tag: r.tag,
    meaning: r.meaning || (isEnglish ? `Matlab: ${cleanIntent || 'Polite reply'}` : ''),
    isBestPick: idx === 0,
    isAiGenerated: false
  }));

  return {
    replies: mappedReplies,
    psychologyInsight: {
      moodTag: tone === 'roast' ? 'Bold / Guarded 🔥' : tone === 'professional' ? 'Direct & Formal 💼' : 'Open / Conversational 💬',
      interestScore: tone === 'roast' ? 42 : tone === 'professional' ? 68 : 65,
      effortBalance: 'Balanced Effort',
      signalFlag: tone === 'roast' ? 'Watch-out: Mixed / tense vibe — boundary zaroori hai' : 'Positive: Clear & respectful conversation flow',
      whatTheyThink: 'Samne wala aapka clear reaction aur vibe dekhna chahta hai.',
      feelingNote: 'Aapka calm aur confident rehna is conversation me sabse best kaam karega.',
      suggestedMove: 'Apne select kiye hue base par crisp aur confident reply dein.',
      whatToSayNext: [
        'Seedha aur clear response do bina over-explain kiye',
        'Thoda light aur confident vibe rakho',
        'Agla step unpe chhod do ya clarity maango'
      ],
      avoidMistake: 'Pehle message me sirf "Hi/Hey" ya over-explain karne se bachein.',
      planBNextStep: 'Agar sirf "Hi" ya "Thanks" aaye, toh unki story ya shared connection par ek chhota open question puchhein.',
      vibeBadge: 'Natural & Low-Pressure ✨',
      bestPickIndex: 0
    }
  };
}

const USER_FEELING_MAP = {
  confused: 'Confused / unsure about mixed signals',
  hurt: 'Hurt / feeling ignored or under-valued',
  nervous: 'Nervous / hesitant — scared of seeming awkward, creepy, or ignored',
  awkward: 'Awkward ("Itne time baad / pehli baar kaise bolu?") — needs a smart natural icebreaker reason',
  crush: 'Secretly likes them / wants to make a classy, charming first impression without simping',
  excited: 'Interested & excited — wants to keep the spark alive',
  boundary: 'Wants a calm, respectful boundary',
  confident: 'Confident & direct — wants a crisp, self-assured message',
  chill: 'Relaxed & balanced — wants a smart read'
};

function getApproachBasisRule(tone) {
  const t = (tone || 'feeling').toLowerCase();
  if (t === 'feeling' || t === 'flirty' || t === 'friendly') {
    return 'APPROACH BASIS: FEELING & EMOTION ❤️ — Connect warmly on emotions, genuine care, empathy, or charming/flirty personal warmth fitting the relationship.';
  }
  if (t === 'logic') {
    return 'APPROACH BASIS: LOGIC & FACTS 🧠 — Be practical, sensible, crystal-clear, and grounded in facts, reasoning, and direct clarity.';
  }
  if (t === 'funny') {
    return 'APPROACH BASIS: FUNNY & WITTY 😂 — Use clever humor, relatable wit, or playful banter that brings an instant smile.';
  }
  if (t === 'professional') {
    return 'APPROACH BASIS: PROFESSIONAL & POLITE 💼 — Stay courteous, crisp, respectful, and workplace/client-appropriate.';
  }
  if (t === 'roast' || t === 'kalesh') {
    return 'APPROACH BASIS: SAVAGE ROAST / STAND 🔥 — Give a sharp, confident desi comeback, witty roast, or firm respectful boundary/mic-drop.';
  }
  return `APPROACH BASIS: ${t.toUpperCase()} — Match this approach naturally.`;
}

/**
 * Generate Smart Replies + Live Psychology Insight via Gemini AI
 */
export async function generateRepliesWithGemini({
  incomingMessage,
  userIntent = '',
  conversationHistory = [],
  tone = 'feeling',
  regionalVibe = 'delhi',
  language = 'hi_latn',
  textStyle = 'natural_slang',
  userFeeling = 'chill'
}) {
  const client = getGeminiClient();

  if (!client) {
    console.warn('[GeminiService] GEMINI_API_KEY is not set or empty. Using intelligent fallback.');
    return generateFallbackReplies({ incomingMessage, userIntent, tone, regionalVibe, language, textStyle });
  }

  const feelingContext = USER_FEELING_MAP[userFeeling] || USER_FEELING_MAP.chill;
  const basisRule = getApproachBasisRule(tone);
  const regionalPrompt = language === 'en'
    ? (REGIONAL_GUIDELINES_EN[regionalVibe] || REGIONAL_GUIDELINES_EN.all_india)
    : (REGIONAL_GUIDELINES[regionalVibe] || REGIONAL_GUIDELINES.all_india);

  const languagePrompt =
    language === 'hi_latn'
      ? 'Language: HINGLISH (Romanized Hindi - Hindi words typed in English script, just like modern Indians chat on WhatsApp/Instagram). Example: "Kal shaam ko chalte hain, batao kya scene hai?"'
      : language === 'hi'
      ? 'Language: HINDI (Written in clean Devanagari script).'
      : `Language: 100% PURE CASUAL ENGLISH.
CRITICAL LANGUAGE & TRANSLATION RULES:
- The user has explicitly selected ENGLISH.
- Even if the incoming message or "What I want to convey" (user intent) is written in Hindi, Hinglish, or Devanagari script, you MUST FULLY TRANSLATE the thought and produce 100% PURE, NATURAL ENGLISH replies.
- STRICTLY FORBIDDEN: Absolutely NO Hindi or Hinglish words, slang, or phrases (DO NOT use "yaar", "batao", "kya scene", "hain", "nahi", "bhai", "chalega", "pakka", "veere", "boss", "bataiye", "sorted h boss").
- Every single word across all 3 reply options MUST be in natural, contemporary, fluent English.`;

  const stylePrompt =
    textStyle === 'natural_slang' && language === 'hi_latn'
      ? 'Texting Style: Relaxed everyday WhatsApp/Instagram Hinglish — write clear, natural words (like "hai", "nahi", "yaar", "batao") with casual rhythm and light emojis when natural. Avoid robotic textbook grammar and avoid overly stripped abbreviations like single-letter "h" or "yr".'
      : 'Texting Style: Clean, well-spaced, natural modern chat spelling.';

  const examplesJson =
    language === 'en'
      ? `{
  "psychologyInsight": {
    "moodTag": "Direct & Time-Focused 💼",
    "interestScore": 72,
    "effortBalance": "Balanced Effort",
    "signalFlag": "Green Flag: Clear timeline ask — genuine coordination",
    "whatTheyThink": "Wo quick confirmation aur reliability chahte hain, zyada detail me nahi jaana chahte.",
    "feelingNote": "Relax raho — ye sirf ek simple update maang rahe hain, personal tension wali koi baat nahi.",
    "suggestedMove": "Seedha exact time bata kar unhe reassure karo — Option 1 best rahega.",
    "whatToSayNext": ["Exact time confirm kar do", "Progress short me bata do", "Next milestone puch lo"],
    "vibeBadge": "Natural & Confident ✨",
    "avoidMistake": "Over-apologize ya lamba excuse mat likhna.",
    "planBNextStep": "Agar wo 'Okay' bolein, toh file bhejte waqt sirf 1-line summary de dena.",
    "bestPickIndex": 0
  },
  "replies": [
     {"text": "I will have the final figures emailed over by 2:15 PM.", "tag": "Confident & Clear", "meaning": "Matlab: 'Aap nishchint rahiye, 2:15 tak final report mail kar dunga.'"},
     {"text": "Just finishing up the final verification now; sending it by 2:15 PM.", "tag": "Reassuring", "meaning": "Matlab: 'Bas last check kar raha hu, 2:15 tak bhej raha hu.'"},
     {"text": "The report is nearly there; I'll send it over shortly before 2:15 PM.", "tag": "Polite & Crisp", "meaning": "Matlab: 'Report bas ready hai, 2:15 se pehle aapke paas hogi.'"}
   ]
}`
      : `{
  "psychologyInsight": {
    "moodTag": "Direct & Time-Focused 💼",
    "interestScore": 72,
    "effortBalance": "Balanced Effort",
    "signalFlag": "Green Flag: Clear & direct coordination",
    "whatTheyThink": "Wo quick confirmation chahte hain taaki kaam aage badh sake.",
    "feelingNote": "Bilkul chill raho — bas clear time batana kaafi hai.",
    "suggestedMove": "Clear time confirm kar do — Option 1 sabse solid rahega.",
    "whatToSayNext": ["Exact time confirm kar do", "Short progress update de do", "Next step puch lo"],
    "vibeBadge": "Natural & Confident ✨",
    "avoidMistake": "Bahut zyada explain ya over-justify mat karo.",
    "planBNextStep": "Agar sirf 'Ok' aaye, toh update bhej kar simple follow-up close kar dena.",
    "bestPickIndex": 0
  },
  "replies": [
     {"text": "Final review done hai, 2:15 PM tak pakka email kar dunga.", "tag": "Direct & Reliable", "meaning": "Matlab: 'Review pura ho gaya hai, 2:15 tak email mil jayega.'"},
     {"text": "Bas last check bacha hai yaar, 2:15 tak file aapke inbox me hogi.", "tag": "Reassuring", "meaning": "Matlab: 'Tension mat lo, 2:15 tak report share kar dunga.'"},
     {"text": "Report almost ready hai, 2:15 PM se pehle bhejta hu.", "tag": "Confident", "meaning": "Matlab: 'Kaam speed me chal raha hai, time se pehle bhej dunga.'"}
   ]
}`;

  const isFirstDm = typeof incomingMessage === 'string' && incomingMessage.trim().startsWith('[FIRST DM]');

  const systemInstruction = `
You are Replyza, an empathetic AI conversation & psychology coach that drafts realistic, human-sounding chat messages AND reads both the other person's psychology and the user's feelings in real time.

CRITICAL INSTRUCTIONS:
1. SCENARIO & DEEP CONTEXT ACCURACY:
   - ${isFirstDm
      ? 'THIS IS A FIRST DM OPENER! The user has NOT received a message yet — they want to initiate conversation for the first time (e.g., someone they already know from college/office/mutuals but never talked to, an Insta story/profile, a newly received number, reconnecting, or work/referral). Adapt strictly to their connection type & feeling! NEVER use stranger-clichés if they already know the person in real life/mutuals, and NEVER address a crush/woman as "Bhai" unless explicitly asked. Keep openers effortless, warm, observant, and 0% creepy.'
      : 'Carefully read the "Incoming message received" and the ongoing "Recent Conversation Context". Reply directly to what they actually said and meant, matching the exact situation (work, crush/dating, friendship, family, conflict, awkward moment).'}
   - Stay 100% on-topic. NEVER inject random food/city clichés ("momos", "CP", "Marine Drive") or suggest coffee/dinner dates unless the context actually involves meeting up.
   - Write like a genuinely emotionally intelligent real human on WhatsApp/Instagram — avoid cringe pick-up lines, robotic praise, or lecturing.
2. USER'S MANDATORY ANSWER BASIS:
   - ${basisRule}
   - ALL 3 replies MUST strictly follow this user-selected Approach Basis!
3. USER INTENT & ROUGH / BROKEN ENGLISH HANDLING:
   - If "What user wants to convey" (userIntent) is provided, ALL 3 reply options MUST express that exact intent clearly and naturally in the chosen language.
4. DISTINCT VARIETY ACROSS THE 3 OPTIONS:
   - Option 1: Short & effortless (1 crisp line, low pressure).
   - Option 2: Warm & engaging (adds a natural hook or light playful/thoughtful follow-up).
   - Option 3: Confident / expressive (slightly bolder or deeper, still authentic and respectful).
5. LIVE MIND READING, INTEREST METER & FEELINGS:
   - User's current feeling: ${feelingContext}.
   - In "psychologyInsight" (always written in warm, simple, clear Hinglish so Indian users immediately understand):
     * "moodTag": 2-4 words + 1 emoji summarizing the other person's current mood / mindset.
     * "interestScore": integer 0 to 100 (${isFirstDm ? 'predicted Reply Chance % for this approach' : 'estimated interest / positive engagement level % based on their message & history'}).
     * "effortBalance": 2-4 words summarizing energy balance (e.g. "${isFirstDm ? 'Low-Pressure Approach' : 'Balanced Effort / Aap Zyada Try Kar Rahe Ho / Wo Engaged Hain'}").
     * "signalFlag": 1 short crisp Green Flag or Red Flag observation (e.g. "Green Flag: Sawal puchh rahe hain" or "Alert: Short dry reply — match energy").
     * "whatTheyThink": 1-2 short sentences revealing what is going on in the OTHER person's mind (or how they will perceive this First DM).
     * "feelingNote": 1 short supportive sentence addressing how the USER is feeling (${feelingContext}).
     * "suggestedMove": 1 crisp actionable sentence advising the best psychological move right now.
     * "whatToSayNext": array of 3 short, specific clickable talking-point ideas (5-10 words each) telling the user what they can say next in this chat.
     * "vibeBadge": 2-4 words summarizing the opener/reply impression (e.g. "0% Creepy • Curious Hook").
     * "avoidMistake": 1 crisp line warning what NOT to send in this situation.
     * "planBNextStep": 1 crisp line advising what to say next if they reply with just "Hi" or "Thanks".
     * "bestPickIndex": 0, 1, or 2 (the strongest psychological pick among the 3 replies).
6. HINDI MEANING & SUBTEXT:
   - Every reply option MUST have a "meaning" field in simple conversational Hinglish explaining the exact effect/vibe of sending that message.
7. Regional Nuance: ${regionalPrompt}
8. ${languagePrompt}
9. ${stylePrompt}
10. Output MUST be a strict valid JSON object ONLY (no markdown fences) matching this structure:
   ${examplesJson}
`;

  let historySection = '';
  if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
    const formattedHistory = conversationHistory
      .slice(-6)
      .map(m => `${m.sender === 'them' ? 'Them' : 'Me'}: "${m.text}"`)
      .join('\n');
    historySection = `Recent Conversation Context (Last few messages exchanged):\n${formattedHistory}\n\n`;
  }

  const cleanedContext = isFirstDm
    ? incomingMessage.replace(/^\[FIRST DM\]\s*/i, '').trim()
    : incomingMessage;

  const userPrompt = isFirstDm
    ? `
FIRST DM INITIATION SCENARIO:
What user noticed / context: "${cleanedContext}"
Selected Approach Basis: ${tone.toUpperCase()}
${userIntent ? `What user wants to say / convey: "${userIntent}"` : 'User wants a natural, confident first message that gets a warm reply.'}

Read the psychology of how the other person will receive a first DM here, and craft the 3 best opening messages + mind-reading insight now.
`
    : `
${historySection}Incoming message received from other person: "${cleanedContext}"
User selected Answer Basis: ${tone.toUpperCase()}
${userIntent ? `What user wants to convey: "${userIntent}"` : 'User wants the best natural replies following the selected Answer Basis and the other person psychology.'}

Analyze their psychology and draft the 3 best reply options now.
`;

  // High-quality primary model first, fast fallback backups
  const candidateModels = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];

  for (const modelName of candidateModels) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: {
          responseMimeType: 'application/json'
        }
      });

      const result = await withTimeout(model.generateContent(userPrompt), 15000, `Replies:${modelName}`);
      const responseText = result.response.text().trim();

      // Clean JSON formatting if enclosed in code blocks
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleanJson);

      const rawReplies = Array.isArray(parsed) ? parsed : parsed?.replies;
      const rawInsight = !Array.isArray(parsed) ? parsed?.psychologyInsight : null;
      const rawBestIdx = Number(rawInsight?.bestPickIndex);
      const bestPickIndex = Number.isInteger(rawBestIdx) && rawBestIdx >= 0 && rawBestIdx < 3 ? rawBestIdx : 0;

      if (Array.isArray(rawReplies) && rawReplies.length > 0) {
        return {
          replies: rawReplies.slice(0, 3).map((item, idx) => ({
            text: applyChatContractions(item.text, language, textStyle),
            tag: item.tag || 'Smart Reply',
            meaning: item.meaning || '',
            isBestPick: idx === bestPickIndex,
            isAiGenerated: true
          })),
          psychologyInsight: rawInsight && rawInsight.whatTheyThink
            ? {
                moodTag: rawInsight.moodTag || 'Live Read 🧠',
                interestScore: Number.isFinite(Number(rawInsight.interestScore))
                  ? Math.max(0, Math.min(100, Math.round(Number(rawInsight.interestScore))))
                  : 65,
                effortBalance: rawInsight.effortBalance || '',
                signalFlag: rawInsight.signalFlag || '',
                whatTheyThink: rawInsight.whatTheyThink,
                feelingNote: rawInsight.feelingNote || '',
                suggestedMove: rawInsight.suggestedMove || '',
                whatToSayNext: Array.isArray(rawInsight.whatToSayNext) ? rawInsight.whatToSayNext.slice(0, 3).map(String) : [],
                vibeBadge: rawInsight.vibeBadge || '',
                avoidMistake: rawInsight.avoidMistake || '',
                planBNextStep: rawInsight.planBNextStep || '',
                bestPickIndex
              }
            : null
        };
      }
    } catch (modelErr) {
      console.warn(`[GeminiService] Model ${modelName} notice: ${modelErr.message}. Trying backup model.`);
    }
  }

  // Graceful fallback if cloud AI is temporarily unreachable
  return generateFallbackReplies({ incomingMessage, userIntent, tone, regionalVibe, language, textStyle });
}

/**
 * Decode and Explain an incoming message in simple Hindi/Hinglish
 */
export async function explainIncomingMessage({ incomingMessage, tone = 'professional' }) {
  const client = getGeminiClient();
  if (!client || !incomingMessage || !incomingMessage.trim()) {
    return {
      detectedTone: 'Direct Check-in 💼',
      meaningInHindi: 'Is message me aapse direct update ya response maanga gaya hai.',
      vibeNote: 'Samne wala seedha update chahta hai. Fikar karne ki koi baat nahi hai.',
      suggestedAction: 'Clear time aur confirmation ke sath reply dijiye.'
    };
  }

  const systemInstruction = `
You are Replyza's Chat Decoder. Your job is to help users who read English understand the EXACT underlying intent, tone, hidden subtext, corporate jargon, or dating cues of any message in simple, reassuring Hindi / Hinglish.

Analyze the incoming message and return a strict valid JSON object with:
1. "detectedTone": Short 2-3 word tone (e.g. "Urgent & Professional ⚡", "Playful Flirting 😉", "Polite Work Check-in 💼", "Casual / Low-effort ☕").
2. "meaningInHindi": Clear 1-2 sentence explanation in simple conversational Hindi/Hinglish explaining what the sender is ACTUALLY saying or asking for. Decode any corporate phrases (like 'circle back', 'touch base', 'per my last email', 'EOD', 'bandwidth') or dating subtexts.
3. "vibeNote": Is the sender angry, stressed, in a rush, friendly, flirting, or strictly professional? Tell the user clearly so they feel relaxed and not stressed.
4. "suggestedAction": Quick 1-sentence tip on what kind of reply would work best here.

Return raw JSON only, no markdown formatting.
`;

  const userPrompt = `Message to decode: "${incomingMessage.trim()}"`;

  for (const modelName of ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-flash-latest']) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: { responseMimeType: 'application/json' }
      });

      const result = await withTimeout(model.generateContent(userPrompt), 10000, `Explain:${modelName}`);
      const text = result.response.text().trim();
      const cleanJson = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      return JSON.parse(cleanJson);
    } catch (err) {
      console.warn(`[GeminiService] explainIncomingMessage (${modelName}) error:`, err.message);
    }
  }

  return {
    detectedTone: tone === 'flirty' ? 'Playful Teasing 😉' : 'Direct Check-in 💼',
    meaningInHindi: 'Is message me aapse direct update ya clarification maangi gayi hai.',
    vibeNote: 'Samne wala aapse real response chahta hai. Stress lene ki zaroorat nahi hai.',
    suggestedAction: 'Confidence ke sath polite ya friendly reply dein.'
  };
}

/**
 * Generate Smart Replies directly from a Chat Screenshot (WhatsApp, Instagram, Tinder, etc.)
 */
export async function generateRepliesFromScreenshot({
  imageBase64,
  mimeType = 'image/png',
  userIntent = '',
  tone = 'flirty',
  regionalVibe = 'delhi',
  language = 'hi_latn',
  textStyle = 'natural_slang',
  userFeeling = 'chill'
}) {
  const client = getGeminiClient();

  if (!client) {
    return {
      detectedSender: 'Them',
      detectedIncomingMessage: 'Could not read image (API key missing).',
      conversationSummary: 'Smart fallback mode.',
      replies: generateFallbackReplies({ incomingMessage: 'Hey!', userIntent, tone, regionalVibe, language, textStyle }),
      isAiGenerated: false
    };
  }

  // Clean data URL prefix if present
  let cleanBase64 = imageBase64;
  let cleanMime = mimeType;
  if (imageBase64.includes(';base64,')) {
    const parts = imageBase64.split(';base64,');
    cleanMime = parts[0].replace(/^data:/, '');
    cleanBase64 = parts[1];
  }

  const regionalPrompt = language === 'en'
    ? (REGIONAL_GUIDELINES_EN[regionalVibe] || REGIONAL_GUIDELINES_EN.all_india)
    : (REGIONAL_GUIDELINES[regionalVibe] || REGIONAL_GUIDELINES.all_india);

  const languagePrompt =
    language === 'hi_latn'
      ? 'Language: HINGLISH (Romanized Hindi - Hindi words typed in English script, just like modern Indians chat on WhatsApp/Instagram). Example: "Kal shaam ko chalte hain, batao kya scene hai?"'
      : language === 'hi'
      ? 'Language: HINDI (Written in clean Devanagari script).'
      : `Language: 100% PURE CASUAL ENGLISH.
CRITICAL LANGUAGE & TRANSLATION RULES:
- The user has chosen PURE ENGLISH.
- Even if the screenshot conversation or "User wants to convey/express" is in Hindi, Hinglish, or Devanagari, you MUST TRANSLATE the intent and write 100% PURE, NATURAL ENGLISH replies.
- STRICTLY FORBIDDEN: Absolutely NO Hindi or Hinglish words, slang, or phrases (DO NOT use "yaar", "batao", "kya scene", "hain", "nahi", "bhai", "chalega", "pakka", "veere", "boss", "bataiye").
- Every single word across all replies MUST be in pure, fluent English.`;

  const stylePrompt =
    textStyle === 'natural_slang' && language === 'hi_latn'
      ? 'Texting Style: Anti-AI Human Texting Mix! Use authentic short chat words: "h" (for hai/hain), "nhi" (for nahi), "rha/rhe/rhi", "kr rha", "yr", "btao", "plz". Do NOT sound like an AI assistant. Sound 100% like a real human texting their friend or crush.'
      : 'Texting Style: Clean, well-spaced, proper spelling.';

  const systemInstruction = `
You are Replyza Vision AI, the ultimate modern Indian chat assistant that reads chat screenshots (WhatsApp, Instagram DM, Tinder, Bumble, Hinge, iMessage) and crafts hyper-personalized human replies.

CRITICAL INSTRUCTIONS:
1. Examine the chat screenshot carefully.
   - Detect who the other person is (sender name if visible in top bar, or 'Them').
   - Identify the LAST message sent by the other person that needs a reply.
   - Understand the context of the chat thread (humor, sarcasm, plans, dating chemistry).
2. Generate EXACTLY 3 DISTINCT reply options matching:
   - ${getApproachBasisRule(tone)}
   - Regional Nuance: ${regionalPrompt}
   - ${languagePrompt}
   - ${stylePrompt}
   ${userIntent ? `- User wants to convey/express: "${userIntent}"` : ''}
3. Also provide a short "psychologyInsight" reading what the other person is thinking, validating the user's feeling (${USER_FEELING_MAP[userFeeling] || USER_FEELING_MAP.chill}), and suggesting 3 "whatToSayNext" ideas.
4. The output MUST be a strict valid JSON object in this format:
   {
     "detectedSender": "Name or 'Them'",
     "detectedIncomingMessage": "The exact latest message sent by them",
     "conversationSummary": "Short 1-sentence summary of the conversation context",
     "psychologyInsight": {
       "moodTag": "Short 2-4 word mood + 1 emoji",
       "interestScore": 70,
       "effortBalance": "Balanced Effort / You Carry More / They Engaged",
       "signalFlag": "1 short Green Flag or Red Flag observation",
       "whatTheyThink": "1-2 short sentences in simple Hinglish about their mindset",
       "feelingNote": "1 short reassuring line in Hinglish matching user feeling",
       "suggestedMove": "1 concise sentence advising best reply move",
       "whatToSayNext": ["Short idea 1", "Short idea 2", "Short idea 3"],
       "bestPickIndex": 0
     },
     "replies": [
       {"text": "Option 1 text", "tag": "Charming & Direct", "meaning": "Matlab: '...' (Vibe explanation)"},
       {"text": "Option 2 text", "tag": "Enthusiastic", "meaning": "Matlab: '...' (Vibe explanation)"},
       {"text": "Option 3 text", "tag": "Playful", "meaning": "Matlab: '...' (Vibe explanation)"}
     ]
   }
5. Return raw JSON only.
`;

  const userPrompt = `
Analyze this chat screenshot.
${userIntent ? `Additional user intent / note: "${userIntent}"` : ''}
Extract the last incoming message from the other person and generate the 3 best reply options + live psychology insight.
`;

  const candidateModels = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];

  for (const modelName of candidateModels) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: {
          responseMimeType: 'application/json'
        }
      });

      const result = await withTimeout(
        model.generateContent([
          {
            inlineData: {
              data: cleanBase64,
              mimeType: cleanMime
            }
          },
          userPrompt
        ]),
        18000,
        `Vision:${modelName}`
      );

      const responseText = result.response.text().trim();
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleanJson);
      const rawBestIdx = Number(parsed?.psychologyInsight?.bestPickIndex);
      const bestPickIndex = Number.isInteger(rawBestIdx) && rawBestIdx >= 0 && rawBestIdx < 3 ? rawBestIdx : 0;

      if (parsed && Array.isArray(parsed.replies) && parsed.replies.length > 0) {
        return {
          detectedSender: parsed.detectedSender || 'Them',
          detectedIncomingMessage: parsed.detectedIncomingMessage || 'Latest message in screenshot',
          conversationSummary: parsed.conversationSummary || '',
          psychologyInsight: parsed.psychologyInsight && parsed.psychologyInsight.whatTheyThink
            ? {
                moodTag: parsed.psychologyInsight.moodTag || 'Live Read 🧠',
                interestScore: Number.isFinite(Number(parsed.psychologyInsight.interestScore))
                  ? Math.max(0, Math.min(100, Math.round(Number(parsed.psychologyInsight.interestScore))))
                  : 68,
                effortBalance: parsed.psychologyInsight.effortBalance || '',
                signalFlag: parsed.psychologyInsight.signalFlag || '',
                whatTheyThink: parsed.psychologyInsight.whatTheyThink,
                feelingNote: parsed.psychologyInsight.feelingNote || '',
                suggestedMove: parsed.psychologyInsight.suggestedMove || '',
                whatToSayNext: Array.isArray(parsed.psychologyInsight.whatToSayNext)
                  ? parsed.psychologyInsight.whatToSayNext.slice(0, 3).map(String)
                  : [],
                bestPickIndex
              }
            : null,
          replies: parsed.replies.slice(0, 3).map((item, idx) => ({
            text: applyChatContractions(item.text, language, textStyle),
            tag: item.tag || 'Smart Reply',
            meaning: item.meaning || '',
            isBestPick: idx === bestPickIndex,
            isAiGenerated: true
          })),
          isAiGenerated: true
        };
      }
    } catch (modelErr) {
      console.warn(`[GeminiService Vision] Model ${modelName} error: ${modelErr.message}. Trying backup.`);
    }
  }

  const fb = generateFallbackReplies({ incomingMessage: 'Hey! What is up?', userIntent, tone, regionalVibe, language, textStyle });
  return {
    detectedSender: 'Them',
    detectedIncomingMessage: 'Unable to analyze screenshot.',
    conversationSummary: '',
    psychologyInsight: fb.psychologyInsight,
    replies: fb.replies,
    isAiGenerated: false
  };
}

/**
 * 1-Tap Tweak of a single generated reply (shorter, spicier, polite, desi)
 */
export async function tweakReplyWithGemini({
  originalReply,
  tweakType = 'shorter',
  incomingMessage = '',
  tone = 'friendly',
  regionalVibe = 'delhi',
  language = 'hi_latn',
  textStyle = 'natural_slang'
}) {
  const client = getGeminiClient();
  const cleanOriginal = (originalReply || '').trim();

  if (!cleanOriginal) {
    throw new Error('originalReply is required');
  }

  const tweakInstructions = {
    shorter: 'Make it ultra-short, punchy, crisp (3 to 8 words max) while keeping the exact meaning and punch.',
    spicier: tone === 'flirty'
      ? 'Dial up the flirtation, confidence, tease, and charm noticeably without crossing into creepy.'
      : 'Make it way bolder, sharper, wittier, and more savage/memorable (mic-drop energy).',
    polite: 'Soften the wording so it feels respectful, warm, mature, and polite without sounding weak.',
    desi: 'Infuse natural Indian conversational swag, relatable desi phrasing, and effortless confidence.'
  };

  const tweakLabels = {
    shorter: 'Short & Punchy ⚡',
    spicier: tone === 'flirty' ? 'Extra Flirty 🔥' : 'Extra Savage 🌶️',
    polite: 'Warm & Polite 🙏',
    desi: 'Desi Swag 😎'
  };

  const languageRule =
    language === 'hi'
      ? 'Output strictly in natural Hindi (Devanagari script).'
      : language === 'hi_latn'
      ? 'Output in natural Hinglish (Roman Hindi + English mix).'
      : 'Output 100% in natural Pure English with zero Hindi words.';

  const regionalNote = language === 'en'
    ? (REGIONAL_GUIDELINES_EN[regionalVibe] || REGIONAL_GUIDELINES_EN.all_india)
    : (REGIONAL_GUIDELINES[regionalVibe] || REGIONAL_GUIDELINES.all_india);

  const fallbackTweak = () => {
    let text = cleanOriginal;
    if (tweakType === 'shorter') {
      const words = cleanOriginal.split(/\s+/).slice(0, 7).join(' ');
      text = words.replace(/[,;]+$/, '') + (words.length < cleanOriginal.length ? '.' : '');
    } else if (tweakType === 'spicier') {
      text = `${cleanOriginal.replace(/[.!]+$/, '')} — no cap 😉🔥`;
    } else if (tweakType === 'polite') {
      text = language === 'en'
        ? `Hey, ${cleanOriginal.charAt(0).toLowerCase()}${cleanOriginal.slice(1)} Hope that works for you!`
        : `Ji bilkul, ${cleanOriginal}`;
    }
    return {
      text: applyChatContractions(text, language, textStyle),
      tag: tweakLabels[tweakType] || 'Tweaked',
      meaning: 'Matlab: Same baat ko updated vibe ke saath likha gaya hai.',
      isAiGenerated: Boolean(client)
    };
  };

  if (!client) {
    return fallbackTweak();
  }

  const systemInstruction = `
You are Replyza's 1-Tap Reply Tuner.
Rewrite the user's selected chat reply according to the requested tweak.
Rules:
1. Tweak goal: ${tweakInstructions[tweakType] || tweakInstructions.shorter}
2. ${languageRule}
3. Regional vibe: ${regionalNote}
4. ${textStyle === 'natural_slang' && language === 'hi_latn' ? 'Use natural short chat words (h, nhi, rha, yr, btao) so it sounds 100% human.' : 'Keep spelling clean and natural.'}
5. Return strict valid JSON object ONLY (no markdown fences) with:
   - "text": the rewritten reply string
   - "tag": short 2-3 word label like "${tweakLabels[tweakType] || 'Tweaked'}"
   - "meaning": 1-line Hindi/Hinglish explanation starting with "Matlab: ..."
`;

  const userPrompt = `
Original reply to tweak: "${cleanOriginal}"
${incomingMessage ? `Context (what they said): "${incomingMessage}"` : ''}
Tone: ${tone}
Tweak type: ${tweakType}
`;

  const candidateModels = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
  for (const modelName of candidateModels) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: { responseMimeType: 'application/json' }
      });

      const result = await withTimeout(model.generateContent(userPrompt), 10000, `Tweak:${modelName}`);
      const raw = result.response.text().trim();
      const cleanJson = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed && parsed.text) {
        return {
          text: applyChatContractions(parsed.text, language, textStyle),
          tag: parsed.tag || tweakLabels[tweakType] || 'Tweaked',
          meaning: parsed.meaning || '',
          isAiGenerated: true
        };
      }
    } catch (err) {
      console.warn(`[GeminiService Tweak] Model ${modelName} error:`, err.message);
    }
  }

  return fallbackTweak();
}

/**
 * Analyze the other person's psychology / hidden intent from pasted messages or chat screenshot
 */
export async function analyzeChatPsychologyWithGemini({
  messagesText = '',
  imageBase64 = '',
  mimeType = 'image/png',
  relationship = 'crush',
  language = 'hi_latn',
  replyTone = 'auto',
  userIntent = '',
  userFeeling = 'confused'
}) {
  const client = getGeminiClient();

  const relationshipDescriptions = {
    crush: 'Crush / Romantic Interest / Dating match',
    friend: 'Close Friend or Casual Friend',
    work: 'Boss / Manager / Client / Colleague',
    ex: 'Ex-partner / Complicated situationship',
    family: 'Relative / Family member'
  };

  const feelingDescriptions = {
    confused: 'Confused / unsure about mixed signals and hidden meaning',
    hurt: 'Hurt / feeling ignored or under-valued by their reply',
    nervous: 'Nervous / overthinking whether replying might seem awkward or clingy',
    excited: 'Interested & excited — wants to keep the positive spark alive naturally',
    boundary: 'Wants a calm, respectful boundary or polite distance without drama',
    chill: 'Relaxed & curious — just wants a smart read on the vibe'
  };

  const relLabel = relationshipDescriptions[relationship] || relationshipDescriptions.crush;
  const feelingLabel = feelingDescriptions[userFeeling] || feelingDescriptions.confused;

  const toneInstructions = {
    auto: 'Craft the 3 recommendedReplies around your smartest psychological bestMove strategy.',
    feeling: 'Craft ALL 3 recommendedReplies on the basis of FEELING & EMOTION ❤️ — warm, emotionally attuned, caring/romantic or heartfelt connection matching the situation.',
    logic: 'Craft ALL 3 recommendedReplies on the basis of LOGIC & FACTS 🧠 — calm, practical, sensible, crystal-clear reasoning without emotional overthinking.',
    funny: 'Craft ALL 3 recommendedReplies on the basis of FUNNY & WITTY 😂 — lighthearted, clever banter that brings a smile while fitting the psychology.',
    roast: 'Craft ALL 3 recommendedReplies on the basis of SAVAGE ROAST / STAND 🔥 — witty desi burns, sharp sarcasm, or firm confident boundary/mic-drop.',
    professional: 'Craft ALL 3 recommendedReplies on the basis of PROFESSIONAL & POLITE 💼 — crisp, respectful, workplace-appropriate, and clear.',
    flirty: 'Craft ALL 3 recommendedReplies in a CHARMING, FLIRTY, playful chemistry style.',
    friendly: 'Craft ALL 3 recommendedReplies in a WARM, CHILL, FRIENDLY casual style.'
  };
  const replyToneRule = toneInstructions[replyTone] || toneInstructions.auto;

  const explanationLangRule =
    language === 'en'
      ? 'Write hiddenIntent, feelingAdvice, greenFlags, redFlags, bestMove, whatToSayIdeas, and recommendedReplies in clear, natural English.'
      : language === 'hi'
      ? 'Write hiddenIntent, feelingAdvice, greenFlags, redFlags, bestMove, and whatToSayIdeas in simple Hindi (Devanagari), and recommendedReplies in natural Hindi.'
      : 'Write hiddenIntent, feelingAdvice, greenFlags, redFlags, bestMove, and whatToSayIdeas in crystal-clear conversational Hinglish (Roman Hindi + English mix) that any Indian user easily understands, and recommendedReplies in natural Hinglish.';

  const clampScore = (val, fallback = 50) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(100, Math.round(n)));
  };

  const fallbackAnalysis = () => ({
    detectedMessage: (messagesText || 'Chat screenshot message').trim().slice(0, 220),
    mindsetTag: relationship === 'work' ? 'Professional & Direct 💼' : 'Cautious / Mixed Signals 🧐',
    hiddenIntent:
      language === 'en'
        ? 'They are keeping their message brief and leaving room before committing, so avoid over-explaining or chasing right now.'
        : 'Samne wala abhi direct commitment nahi de raha aur thoda safe distance rakh raha hai — zyada overthink karne ki zaroorat nahi h.',
    feelingAdvice:
      language === 'en'
        ? 'It is completely normal to feel unsure here. Take a breath, do not rush an emotional reply, and keep your dignity intact.'
        : 'Aapka aisa feel karna bilkul natural hai. Jaldbazi me emotional ya lamba message mat bhejo — calm rehkar apni value maintain rakho.',
    scores: {
      interest: relationship === 'work' ? 60 : 48,
      warmth: 50,
      ego: 42,
      honesty: 65
    },
    greenFlags: ['Seedha aur clear wording use ki hai', 'Conversation open rakhi hai'],
    redFlags: ['Thoda low-effort ya short response lag raha hai', 'Clear plan ya next step abhi missing hai'],
    bestMove:
      language === 'en'
        ? 'Match their energy: reply calmly, stay confident, and do not double-text.'
        : 'Unki energy match karo: calm aur confident short reply do, aur double-text bilkul mat karo.',
    whatToSayIdeas:
      language === 'en'
        ? [
            'Acknowledge calmly without sounding desperate',
            'Keep the ball in their court with a light question',
            'Shift lightly to a casual topic or plan'
          ]
        : [
            'Over-explain kiye bina chill aur confident baat bolo',
            'Unke upar chhod do: kab free ho ya kya plan h pucho',
            'Mood halka rakhne ke liye thoda playful ya witty angle lo'
          ],
    recommendedReplies: [
      {
        text: language === 'en' ? 'Sounds good, let me know once you are sure!' : 'Sahi h, jab confirm ho bta dena!',
        tag: replyTone === 'roast' ? 'Cool Burn 🔥' : replyTone === 'professional' ? 'Crisp & Polite 💼' : 'Unbothered & Cool',
        meaning: 'Matlab: Main chill hu, tum apne hisaab se confirm kar lena.'
      },
      {
        text: language === 'en' ? 'Alright, catch you when things are less busy.' : 'Thik h, jab free ho tab baat krte h.',
        tag: 'Balanced Distance',
        meaning: 'Matlab: Pressure nahi dal raha, casual space de raha hu.'
      },
      {
        text: language === 'en' ? 'Haha fair enough, keeping it chill.' : 'Haha sahi h, scene chill rakhte h.',
        tag: 'Playful & Confident',
        meaning: 'Matlab: Light mood me conversation close kar di.'
      }
    ],
    isAiGenerated: false
  });

  if (!client) {
    return fallbackAnalysis();
  }

  const systemInstruction = `
You are Replyza's Empathetic Chat Psychology & Conversation Coach.
Your job is to understand BOTH sides of the conversation:
(A) What the OTHER PERSON is really thinking/feeling (hidden subtext that doesn't immediately hit the mind).
(B) How the USER is currently feeling ("${feelingLabel}") and how to protect their confidence and emotional peace while maintaining the chat well.

IMPORTANT GUIDELINES:
1. Relationship context: ${relLabel}. Interpret wording strictly through this relationship lens.
2. User's current feeling: ${feelingLabel}. Directly address this feeling in "feelingAdvice" with warmth, clarity, and practical perspective.
3. Be insightful, realistic, practical, and empathetic — point out subtle clues in their phrasing, punctuation, length, delays/excuses, or tone (do NOT sound like fortune-telling or fake astrology).
4. ${explanationLangRule}
5. Reply Style Requirement: ${replyToneRule}
${userIntent ? `6. User Intent Requirement: The user specifically wants to convey/say: "${userIntent.trim()}". ALL 3 recommendedReplies must incorporate this intent naturally while matching the requested reply style.` : ''}
7. Return STRICT VALID JSON object ONLY (no markdown fences) with these exact fields:
   - "detectedMessage": short summary or exact latest incoming message from them (string)
   - "mindsetTag": short 2-4 word label with 1 emoji (e.g., "Testing Your Patience 🧐", "Warm & Genuinely Interested 💖", "Low-Effort Breadcrumbing 💀", "Guarded / Defensive 🛡️", "Urgent & Task-Focused 💼")
   - "hiddenIntent": 2-3 clear sentences explaining what is likely going on in their mind and the subtle meaning behind their words.
   - "feelingAdvice": 1-2 empathetic, grounding sentences tailored directly to the user's current feeling (${feelingLabel}) so they feel emotionally clear and confident before replying.
   - "scores": { "interest": 0-100, "warmth": 0-100, "ego": 0-100, "honesty": 0-100 }
   - "greenFlags": array of 2-3 concise positive signals spotted (strings)
   - "redFlags": array of 2-3 concise watch-out / negative signals spotted (strings)
   - "bestMove": 1-2 actionable sentences on the smartest psychological move (timing, energy matching, what to avoid).
   - "whatToSayIdeas": array of 3 short, specific talking-point ideas telling the user WHAT they should talk about or say next (5-12 words each).
   - "recommendedReplies": array of 3 objects, each with { "text": "...", "tag": "...", "meaning": "Matlab: ..." }, strictly matching the Reply Style (${replyTone}) and sensitive to the user's feeling!
`;

  const hasImage = Boolean(imageBase64 && imageBase64.trim());
  let cleanBase64 = '';
  let cleanMime = mimeType;
  if (hasImage) {
    cleanBase64 = imageBase64.trim();
    if (cleanBase64.includes(';base64,')) {
      const parts = cleanBase64.split(';base64,');
      cleanMime = parts[0].replace(/^data:/, '');
      cleanBase64 = parts[1];
    }
  }

  const promptText = `
Analyze BOTH the other person's hidden psychology AND guide the user based on their feeling (${feelingLabel}) in this ${relLabel} chat.
${messagesText ? `Messages / Context:\n"${messagesText.trim()}"` : 'Examine the attached chat screenshot carefully (focus on what the OTHER person wrote).'}
${userIntent ? `User wants to convey: "${userIntent.trim()}"` : ''}
Requested reply style: ${replyTone}.
Return the complete JSON Mind Reader report now.
`;

  const candidateModels = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
  for (const modelName of candidateModels) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: { responseMimeType: 'application/json' }
      });

      const contentInput = hasImage
        ? [{ inlineData: { data: cleanBase64, mimeType: cleanMime } }, promptText]
        : promptText;

      const result = await withTimeout(
        model.generateContent(contentInput),
        hasImage ? 18000 : 12000,
        `Psychology:${modelName}`
      );
      const raw = result.response.text().trim();
      const cleanJson = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed && parsed.hiddenIntent) {
        return {
          detectedMessage: parsed.detectedMessage || messagesText.trim().slice(0, 220),
          mindsetTag: parsed.mindsetTag || 'Mixed Signals 🧐',
          hiddenIntent: parsed.hiddenIntent,
          feelingAdvice: parsed.feelingAdvice || '',
          scores: {
            interest: clampScore(parsed.scores?.interest, 55),
            warmth: clampScore(parsed.scores?.warmth, 50),
            ego: clampScore(parsed.scores?.ego, 40),
            honesty: clampScore(parsed.scores?.honesty, 60)
          },
          greenFlags: Array.isArray(parsed.greenFlags) ? parsed.greenFlags.slice(0, 3) : [],
          redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags.slice(0, 3) : [],
          bestMove: parsed.bestMove || '',
          whatToSayIdeas: Array.isArray(parsed.whatToSayIdeas) ? parsed.whatToSayIdeas.slice(0, 3).map(String) : [],
          recommendedReplies: Array.isArray(parsed.recommendedReplies)
            ? parsed.recommendedReplies.slice(0, 3).map(r => ({
                text: applyChatContractions(r.text || '', language, 'natural_slang'),
                tag: r.tag || 'Smart Move',
                meaning: r.meaning || ''
              }))
            : [],
          isAiGenerated: true
        };
      }
    } catch (err) {
      console.warn(`[GeminiService Psychology] Model ${modelName} error:`, err.message);
    }
  }

  return fallbackAnalysis();
}

