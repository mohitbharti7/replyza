import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini Client & Daily Global Cap Guard
let genAI = null;
let dailyCallCounter = { date: '', count: 0 };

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

// Regional Nuance Guidelines (Hindi / Hinglish)
const REGIONAL_GUIDELINES = {
  delhi: 'Vibe: Delhi / NCR swag, street-smart slang ("kya scene h", "yr", "sahi m", "momos/CP", high energy). Natural and confident.',
  kashmir: 'Vibe: Kashmiri gentle warmth, poetic, respectful, soothing nuances ("thand", "garam chai/kehwa", "haseen mausam", sukoon).',
  punjab: 'Vibe: Punjab / Chandigarh high-spirited, affectionate, lively ("veere/ji", "scene set h", warm smile, enthusiastic).',
  mumbai: 'Vibe: Mumbai bindaas, cutting chai, Marine Drive / Bandstand, "sorted h boss", chill, fast-paced and witty.',
  bangalore: 'Vibe: Bangalore techie chill, filter coffee, Church Street / Koramangala / Indiranagar cafe vibes, beating traffic.',
  lucknow: 'Vibe: UP / Lucknow tehzeeb, courteous wit, sweet charm, respectful ("hum/aap", "hukm", polite banter).',
  kolkata: 'Vibe: Sweet, cultured, adda & coffee warmth, artistic and gentle touch.',
  all_india: 'Vibe: Modern pan-India casual chat rhythm, natural and relatable.'
};

// Regional Nuance Guidelines for Pure English (Zero Hindi words, natural contemporary English)
const REGIONAL_GUIDELINES_EN = {
  delhi: 'Vibe: Delhi NCR energetic urban vibe, confident, witty city talk (Connaught Place, rooftop cafes, lively plans). 100% in natural English without any Hindi words.',
  kashmir: 'Vibe: Kashmiri gentle warmth, poetic, respectful, soothing calmness (pleasant chill, cozy cafes). 100% in natural English without any Hindi words.',
  punjab: 'Vibe: High-spirited, warm, affectionate, cheerful energy. 100% in natural English without any Hindi words.',
  mumbai: 'Vibe: Mumbai chill, breezy coast & cafe vibes (Marine Drive, coffee, quick banter). 100% in natural English without any Hindi words.',
  bangalore: 'Vibe: Techie cool, cafe culture (Indiranagar, Koramangala). 100% in natural English without any Hindi words.',
  lucknow: 'Vibe: Courteous wit, graceful charm, polite warmth. 100% in natural English without any Hindi words.',
  kolkata: 'Vibe: Sweet, cultured, coffee warmth, artistic touch. 100% in natural English without any Hindi words.',
  all_india: 'Vibe: Contemporary pan-India casual chat rhythm, natural, friendly and relatable. 100% in natural English without any Hindi words.'
};

/**
 * Anti-AI texting post-processor to ensure chat abbreviations match natural texting.
 */
function applyChatContractions(text, language, textStyle) {
  if (!text || language !== 'hi_latn' || textStyle !== 'natural_slang') return text;
  
  const contractions = [
    [/\bhai\b/gi, 'h'],
    [/\bhain\b/gi, 'h'],
    [/\bnahi\b/gi, 'nhi'],
    [/\braha\b/gi, 'rha'],
    [/\brahe\b/gi, 'rhe'],
    [/\brahi\b/gi, 'rhi'],
    [/\bkar raha\b/gi, 'kr rha'],
    [/\bkar rahe\b/gi, 'kr rhe'],
    [/\bkar rahi\b/gi, 'kr rhi'],
    [/\bkaro\b/gi, 'kro'],
    [/\bkarein\b/gi, 'krein'],
    [/\bkarna\b/gi, 'krna'],
    [/\bbatao\b/gi, 'btao'],
    [/\bbataiye\b/gi, 'btaiye'],
    [/\bbohot\b/gi, 'bhot'],
    [/\bbahut\b/gi, 'bhot'],
    [/\btheek\b/gi, 'thik'],
    [/\bkahan\b/gi, 'kaha'],
    [/\bwaise\b/gi, 'wse'],
    [/\byaar\b/gi, 'yr'],
    [/\bplease\b/gi, 'plz']
  ];

  let res = text;
  for (const [pattern, replacement] of contractions) {
    res = res.replace(pattern, replacement);
  }
  return res;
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
      if (tone === 'flirty') {
        replies = [
          { text: `You definitely know how to make me smile with that! 😉`, tag: 'Charming' },
          { text: `Well, that just made my day so much more interesting ✨`, tag: 'Confident' },
          { text: `Are you always this charming, or am I just special? 😜`, tag: 'Playful' }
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
      if (tone === 'flirty') {
        replies = [
          { text: `Aapka message dekh kr face pe smile aa gayi! 😉`, tag: 'Charming' },
          { text: `Waise aap hamesha itne cute baatein krte ho kya? ✨`, tag: 'Playful' },
          { text: `Main toh wait hi kr rha tha aapke text ka! Btao aage ka kya plan h? 😉`, tag: 'Confident' }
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

  return replies.map(r => ({
    text: applyChatContractions(r.text, language, textStyle),
    tag: r.tag,
    meaning: r.meaning || (isEnglish ? `Matlab: ${cleanIntent || 'Polite reply'}` : ''),
    isAiGenerated: false
  }));
}

/**
 * Generate Smart Replies via Gemini AI
 */
export async function generateRepliesWithGemini({
  incomingMessage,
  userIntent = '',
  conversationHistory = [],
  tone = 'flirty',
  regionalVibe = 'delhi',
  language = 'hi_latn',
  textStyle = 'natural_slang'
}) {
  const client = getGeminiClient();

  if (!client) {
    console.warn('[GeminiService] GEMINI_API_KEY is not set or empty. Using intelligent fallback.');
    return generateFallbackReplies({ incomingMessage, userIntent, tone, regionalVibe, language, textStyle });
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
- The user has explicitly selected ENGLISH.
- Even if the incoming message or "What I want to convey" (user intent) is written in Hindi, Hinglish, or Devanagari script, you MUST FULLY TRANSLATE the thought and produce 100% PURE, NATURAL ENGLISH replies.
- STRICTLY FORBIDDEN: Absolutely NO Hindi or Hinglish words, slang, or phrases (DO NOT use "yaar", "batao", "kya scene", "hain", "nahi", "bhai", "chalega", "pakka", "veere", "boss", "bataiye", "sorted h boss").
- Every single word across all 3 reply options MUST be in natural, contemporary, fluent English.`;

  const stylePrompt =
    textStyle === 'natural_slang' && language === 'hi_latn'
      ? 'Texting Style: Anti-AI Human Texting Mix! Use authentic short chat words where appropriate: "h" (for hai/hain), "nhi" (for nahi), "rha/rhe/rhi", "kr rha", "yr", "btao", "plz". Do NOT write like a robotic AI or grammar textbook. Sound 100% like a real human texting their friend or crush.'
      : 'Texting Style: Clean, well-spaced, proper spelling.';

  const examplesJson =
    language === 'en'
      ? `[
     {"text": "I will have the final figures emailed over by 2:15 PM.", "tag": "Confident & Professional", "meaning": "Matlab: 'Aap nishchint rahiye, 2:15 tak final report mail kar dunga.' (Ye reliable aur pro lagta hai)."},
     {"text": "Just finishing up the final verification now; sending it by 2:15 PM.", "tag": "Reassuring", "meaning": "Matlab: 'Bas last check kar raha hu, 2:15 tak bhej raha hu.' (Ye calm aur focused sound karta hai)."},
     {"text": "The report is nearly there; I'll send it over to you shortly before 2:15 PM.", "tag": "Direct", "meaning": "Matlab: 'Report bas ready hai, 2:15 se pehle aapke paas hogi.' (Ye seedha aur polite hai)."}
   ]`
      : language === 'hi'
      ? `[
     {"text": "मैं 2:15 बजे तक अंतिम आंकड़े ईमेल कर दूँगा।", "tag": "आत्मविश्वासी और पेशेवर", "meaning": "स्पष्ट और समय पर दिया गया उत्तर।"},
     {"text": "बस अंतिम जांच पूरी हो रही है, 2:15 बजे तक भेज रहा हूँ।", "tag": "सहज", "meaning": "काम में प्रगति और भरोसेमंद रुख।"},
     {"text": "रिपोर्ट लगभग तैयार है, 2:15 बजे तक आपके पास होगी।", "tag": "सटीक", "meaning": "समयबद्ध और विनम्र।"}
   ]`
      : `[
     {"text": "Final review done h, 2:15 PM tak pakka email kr dunga.", "tag": "Direct & Reliable", "meaning": "Matlab: 'Review pura ho gaya h, 2:15 tak email mil jayega.'"},
     {"text": "Bas last check bacha h yr, 2:15 tak file aapke inbox me hogi.", "tag": "Reassuring", "meaning": "Matlab: 'Tension mat lo, 2:15 tak report share kr dunga.'"},
     {"text": "Report almost ready h, 2:15 PM se pehle bhejta hu.", "tag": "Confident", "meaning": "Matlab: 'Kaam speed me chal rha h, time se pehle bhej dunga.'"}
   ]`;

  const systemInstruction = `
You are Replyza, an intelligent, empathetic modern AI chat assistant that drafts realistic, ultra-natural chat replies for WhatsApp, Instagram, work, and personal conversations.

CRITICAL INSTRUCTIONS & CONVERSATION UNDERSTANDING:
1. DEEP CONVERSATION RELEVANCE:
   - Carefully read the "Incoming message received" and the ongoing "Recent Conversation Context".
   - You MUST understand the specific real-life scenario being discussed (e.g. work deadlines, college assignments, health, emotions, late replies, jokes, plans, questions).
   - NEVER default to coffee, dinner, or date plans unless the incoming message or conversation context specifically mentions meeting up!
   - Every single reply option MUST directly respond to what the other person actually asked or stated.
2. USER INTENT & ROUGH / BROKEN ENGLISH HANDLING:
   - If "What I want to convey" (userIntent) is provided, ALL 3 reply options MUST accurately express that exact intent or meaning, phrased with different nuances/styles matching the requested tone.
   - If the user writes in rough or broken English, with spelling errors, grammatical mistakes, or mixed Hindi/Hinglish (e.g., "I not do today fever tomorrow give", "boss angry delay report"), understand the core meaning with empathy, correct all grammatical flaws naturally, and produce 3 elegant, fluent, modern English alternatives.
3. HINDI MEANING & CONFIDENCE SUBTEXT:
   - For every single reply option, you MUST include a "meaning" field containing a concise 1-line explanation in conversational Hindi/Hinglish (e.g. "Matlab: '...' (Vibe note)").
   - This gives Indian users who understand English 100% confidence and safety before sending.
4. Tone required: ${tone.toUpperCase()}. (flirty = playful chemistry & charm; friendly = warm, supportive & casual; professional = polite, crisp, workplace appropriate; funny = witty banter & relatable humor; kalesh = brutal, witty, savage desi comebacks, hilarious roasts, standup comedian style mic-drops, street-smart Indian banter, savage clapbacks that completely shut down taunts, arrogance, or group chat arguments with humor and supreme confidence!).
5. Regional Nuance: ${regionalPrompt}
6. ${languagePrompt}
7. ${stylePrompt}
8. You must return EXACTLY 3 DISTINCT reply options:
   - Option 1: Smooth, direct, or confident (or Sarcastic Cold Burn if Kalesh).
   - Option 2: Energetic, reassuring, or warm (or Desi Kalesh Roast if Kalesh).
   - Option 3: Playful, witty, or relaxed (or Mic Drop / Total Shutdown if Kalesh).
9. The output MUST be a strict valid JSON array containing 3 objects with "text", "tag", and "meaning" fields.
   Example format:
   ${examplesJson}
10. Do not include markdown codeblocks (\`\`\`json) outside the JSON. Return raw parseable JSON only.
`;

  let historySection = '';
  if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
    const formattedHistory = conversationHistory
      .slice(-6)
      .map(m => `${m.sender === 'them' ? 'Them' : 'Me'}: "${m.text}"`)
      .join('\n');
    historySection = `Recent Conversation Context (Last few messages exchanged):\n${formattedHistory}\n\n`;
  }

  const userPrompt = `
${historySection}Incoming message received from other person: "${incomingMessage}"
${userIntent ? `What I want to convey or say in response: "${userIntent}"` : 'I want to respond naturally in the selected tone based on the conversation flow.'}

Draft the 3 best reply options now.
`;

  // Multi-model resilience: ultra-fast primary model with preview backup
  const candidateModels = ['gemini-3.1-flash-lite', 'gemini-3-flash-preview'];

  for (const modelName of candidateModels) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: {
          responseMimeType: 'application/json'
        }
      });

      const result = await model.generateContent(userPrompt);
      const responseText = result.response.text().trim();

      // Clean JSON formatting if enclosed in code blocks
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsedReplies = JSON.parse(cleanJson);

      if (Array.isArray(parsedReplies) && parsedReplies.length > 0) {
        return parsedReplies.slice(0, 3).map(item => ({
          text: applyChatContractions(item.text, language, textStyle),
          tag: item.tag || 'Smart Reply',
          meaning: item.meaning || '',
          isAiGenerated: true
        }));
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

  for (const modelName of ['gemini-3.1-flash-lite', 'gemini-3-flash-preview']) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: { responseMimeType: 'application/json' }
      });

      const result = await model.generateContent(userPrompt);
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
  textStyle = 'natural_slang'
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
   - Tone: ${tone.toUpperCase()}
   - Regional Nuance: ${regionalPrompt}
   - ${languagePrompt}
   - ${stylePrompt}
   ${userIntent ? `- User wants to convey/express: "${userIntent}"` : ''}
3. The output MUST be a strict valid JSON object in this format:
   {
     "detectedSender": "Name or 'Them'",
     "detectedIncomingMessage": "The exact latest message sent by them",
     "conversationSummary": "Short 1-sentence summary of the conversation context",
     "replies": [
       {"text": "Option 1 text", "tag": "Charming & Direct", "meaning": "Matlab: '...' (Vibe explanation)"},
       {"text": "Option 2 text", "tag": "Enthusiastic", "meaning": "Matlab: '...' (Vibe explanation)"},
       {"text": "Option 3 text", "tag": "Playful", "meaning": "Matlab: '...' (Vibe explanation)"}
     ]
   }
4. Return raw JSON only.
`;

  const userPrompt = `
Analyze this chat screenshot.
${userIntent ? `Additional user intent / note: "${userIntent}"` : ''}
Extract the last incoming message from the other person and generate the 3 best reply options.
`;

  const candidateModels = ['gemini-3-flash-preview', 'gemini-3.8-flash'];

  for (const modelName of candidateModels) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: {
          responseMimeType: 'application/json'
        }
      });

      const result = await model.generateContent([
        {
          inlineData: {
            data: cleanBase64,
            mimeType: cleanMime
          }
        },
        userPrompt
      ]);

      const responseText = result.response.text().trim();
      const cleanJson = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleanJson);

      if (parsed && Array.isArray(parsed.replies) && parsed.replies.length > 0) {
        return {
          detectedSender: parsed.detectedSender || 'Them',
          detectedIncomingMessage: parsed.detectedIncomingMessage || 'Latest message in screenshot',
          conversationSummary: parsed.conversationSummary || '',
          replies: parsed.replies.slice(0, 3).map(item => ({
            text: applyChatContractions(item.text, language, textStyle),
            tag: item.tag || 'Smart Reply',
            meaning: item.meaning || '',
            isAiGenerated: true
          })),
          isAiGenerated: true
        };
      }
    } catch (modelErr) {
      console.warn(`[GeminiService Vision] Model ${modelName} error: ${modelErr.message}. Trying backup.`);
    }
  }

  return {
    detectedSender: 'Them',
    detectedIncomingMessage: 'Unable to analyze screenshot.',
    conversationSummary: '',
    replies: generateFallbackReplies({ incomingMessage: 'Hey! What is up?', userIntent, tone, regionalVibe, language, textStyle }),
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

  const candidateModels = ['gemini-3-flash-preview', 'gemini-3.8-flash'];
  for (const modelName of candidateModels) {
    try {
      const model = client.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: { responseMimeType: 'application/json' }
      });

      const result = await model.generateContent(userPrompt);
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
    funny: 'Craft ALL 3 recommendedReplies in a FUNNY, witty, lighthearted, banter-filled style that makes them smile/laugh while fitting the psychology.',
    roast: 'Craft ALL 3 recommendedReplies in a SAVAGE ROAST / KALESH comeback style — witty desi burns, sharp sarcasm, or confident mic-drops without crossing into hate speech.',
    professional: 'Craft ALL 3 recommendedReplies in a POLITE, CRISP, PROFESSIONAL workplace-appropriate style that stays respectful, clear, and firm.',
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

  const candidateModels = ['gemini-3.1-flash-lite', 'gemini-3-flash-preview'];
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

      const result = await model.generateContent(contentInput);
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

