// Replyza Curated Conversational Dataset & Template Engine
// High quality, culturally natural Hindi/Hinglish to English mappings across 8 tones and 4 platforms

export const PLATFORMS = [
  { id: 'whatsapp', name: 'WhatsApp', icon: 'MessageCircle', description: 'Quick, personal & conversational replies' },
  { id: 'instagram', name: 'Instagram DM', icon: 'Camera', description: 'Trendy, catchy & engaging social responses' },
  { id: 'general', name: 'General Chat', icon: 'MessageSquare', description: 'Versatile messages for any messenger' },
  { id: 'professional', name: 'Professional', icon: 'Briefcase', description: 'Polite, clear & workplace-appropriate messages' },
];

export const SUPPORTED_LANGUAGES = [
  { code: 'hi_latn', name: 'Hinglish', flag: '🇮🇳', native: 'Hinglish' },
  { code: 'en', name: 'English', flag: '🇬🇧', native: 'English' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳', native: 'हिंदी' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸', native: 'Español' },
  { code: 'fr', name: 'French', flag: '🇫🇷', native: 'Français' },
  { code: 'de', name: 'German', flag: '🇩🇪', native: 'Deutsch' },
  { code: 'ar', name: 'Arabic', flag: '🇦🇪', native: 'العربية' },
];

export const TONES = [
  { id: 'friendly', name: 'Friendly', emoji: '😊', desc: 'Warm, approachable & easy-going' },
  { id: 'polite', name: 'Polite', emoji: '🙏', desc: 'Respectful, courteous & humble' },
  { id: 'professional', name: 'Professional', emoji: '💼', desc: 'Crisp, articulate & business-ready' },
  { id: 'confident', name: 'Confident', emoji: '⚡', desc: 'Direct, assertive & positive' },
  { id: 'casual', name: 'Casual', emoji: '✌️', desc: 'Chill, relaxed & effortless' },
  { id: 'flirty', name: 'Flirty', emoji: '😉', desc: 'Playful, charming & subtly witty' },
  { id: 'romantic', name: 'Romantic', emoji: '❤️', desc: 'Sweet, heartfelt & deeply caring' },
  { id: 'funny', name: 'Funny', emoji: '😄', desc: 'Lighthearted, humorous & witty' },
];

export const SITUATIONS = [
  { id: 'greetings', label: 'Someone said Hello / Hey', hint: 'Kisine hello/hi bola' },
  { id: 'thanks', label: 'Someone thanked you', hint: 'Kisine shukriya/thanks kaha' },
  { id: 'invite', label: 'Invited somewhere / Hanging out', hint: 'Kisine party ya milne ka invite diya' },
  { id: 'apology', label: 'Need to apologize / Say sorry', hint: 'Galti ho gayi, sorry bolna hai' },
  { id: 'continue', label: 'Keep the conversation going', hint: 'Baat ko aage badhana hai' },
  { id: 'decline', label: 'Decline politely / Say no', hint: 'Respectfully mana karna hai' },
  { id: 'professional', label: 'Work / Boss / Colleague reply', hint: 'Office ya client ka reply dena hai' },
  { id: 'dating', label: 'Dating match / Crush reply', hint: 'Crush ya match ko impressive reply' },
];

// Curated Situation Scenarios Matrix
export const SITUATION_TEMPLATES = {
  greetings: {
    friendly: [
      "Hey! Great to hear from you! How's your day treating you?",
      "Hey there! Always happy to see your message. What's going on?",
      "Hey! Hope you're having an awesome day. What's new?"
    ],
    polite: [
      "Hello! Hope you are doing well today.",
      "Greetings! Thank you for reaching out. How can I help you?",
      "Hello, hope everything is fine on your end."
    ],
    professional: [
      "Hello, hope this message finds you well.",
      "Good day. Thank you for connecting. How may I assist you today?",
      "Hello! Hope you're having a productive week."
    ],
    confident: [
      "Hey! Good to see you popping in. What are we planning today?",
      "Hey! Perfect timing. What's on your mind?",
      "Hey! Glad you reached out. What's the update?"
    ],
    casual: [
      "Yo! What's up?",
      "Hey hey, what's cookin'?",
      "Hey! What's good with you today?"
    ],
    flirty: [
      "Well, look who decided to brighten up my day! 😉 What's up?",
      "Hey you! I was just hoping you'd text. How are you?",
      "Hey there stranger, somebody's looking sharp in my notifications!"
    ],
    romantic: [
      "Hey love! Just seeing your name pop up brought a smile to my face.",
      "Hello dearest! I've been thinking about you today. How are you?",
      "Hey sweetie! So happy you texted. How was your day?"
    ],
    funny: [
      "Look who's back from the dead! 😜 What's up?",
      "Hey! Wow, you actually remembered I exist! Just kidding, how are you?",
      "Emergency averted, you texted! What's the latest gossip?"
    ]
  },
  thanks: {
    friendly: [
      "You're very welcome! Always here if you need anything else.",
      "Anytime! Glad I could help you out. 😊",
      "No worries at all, happy to help!"
    ],
    polite: [
      "It is my absolute pleasure. Please feel free to reach out anytime.",
      "You are most welcome. I am glad I could be of assistance.",
      "Don't mention it at all, truly happy to help."
    ],
    professional: [
      "You're very welcome. Please let me know if any further clarification is required.",
      "Glad to be of assistance. Looking forward to our next steps.",
      "My pleasure. Do not hesitate to let me know if you need anything else."
    ],
    confident: [
      "Anytime! You know you can always count on me.",
      "Glad I could deliver for you. Let's keep the momentum going!",
      "Happy to help! We make a great team."
    ],
    casual: [
      "Chill, no stress at all!",
      "Anytime, bro! You got it.",
      "No biggie! Catch you later."
    ],
    flirty: [
      "You're welcome! You know I'd do pretty much anything for that smile. 😉",
      "Anytime for you! Now you owe me a coffee though. ☕",
      "Glad to be your hero today. What's my reward? 😉"
    ],
    romantic: [
      "Always for you, my love. Anything you need, always.",
      "You never have to thank me, sweetheart. Seeing you happy is all that matters.",
      "It's always my pleasure to be there for you."
    ],
    funny: [
      "You're welcome! I accept cash, pizza, and compliments. 😉",
      "Don't mention it! My consulting fee is just one cup of chai.",
      "No problem! Just adding this to my good karma scoreboard."
    ]
  },
  invite: {
    friendly: [
      "That sounds like so much fun! Count me in. What time are we meeting?",
      "I'd love to join! Send me the details and location.",
      "Sounds like a great plan! Can't wait to catch up."
    ],
    polite: [
      "Thank you so much for the kind invitation. I would be delighted to attend.",
      "That is very thoughtful of you to invite me. I will surely make time to be there.",
      "Thank you for having me! Looking forward to seeing everyone."
    ],
    professional: [
      "Thank you for the invitation. I have confirmed this on my calendar.",
      "I appreciate the invite and look forward to participating.",
      "Thank you. Looking forward to an engaging and fruitful session."
    ],
    confident: [
      "Sounds awesome! I'll definitely be there. Let's make it count.",
      "Count me in! Looking forward to having a blast together.",
      "I'm in! Let me know if there's anything I should bring."
    ],
    casual: [
      "Done deal! See you there.",
      "Sounds lit, I'm down!",
      "Super down! Just shoot me the time and location."
    ],
    flirty: [
      "If you're going to be there, there's no way I'm missing it! 😉",
      "A date with you? You didn't even have to ask twice. See you there!",
      "I'm definitely coming. You better save a seat next to you!"
    ],
    romantic: [
      "I would love nothing more than spending time with you. Can't wait to see you.",
      "Any moment with you is special. I'm counting down the hours!",
      "Yes, absolutely! Just being around you makes everything better."
    ],
    funny: [
      "Will there be free food? If yes, I'm already on my way! 🍕",
      "I was going to be lazy today, but for you, I'll put on real clothes! 😂",
      "Count me in before I change my mind and decide to nap!"
    ]
  },
  apology: {
    friendly: [
      "I'm really sorry about that! I didn't mean to cause any inconvenience. Let me make it up to you.",
      "So sorry for the mix-up! Thanks so much for being understanding.",
      "My bad completely! Really sorry for keeping you waiting."
    ],
    polite: [
      "Please accept my sincere apologies for the delay and any inconvenience caused.",
      "I deeply regret the oversight and promise to ensure this does not happen again.",
      "My apologies for the miscommunication. Thank you for your patience with me."
    ],
    professional: [
      "Please accept my apologies for the delay. I am taking immediate corrective action.",
      "I apologize for the oversight. The revised files have been updated for your review.",
      "My apologies for any inconvenience this may have caused. Thank you for your understanding."
    ],
    confident: [
      "My apologies on that. I've already corrected the issue and we are good to go.",
      "That one is on me. I'm fixing it right away so there's no further friction.",
      "Thanks for pointing that out. Handled and resolved!"
    ],
    casual: [
      "Ah my bad! Totally slipped my mind, sorry!",
      "Sorry about that! Let's get it sorted right away.",
      "My fault completely, won't happen again!"
    ],
    flirty: [
      "I'm so sorry! Can I buy you a coffee to make up for my terrible behavior? ☕🥺",
      "I promise I'm usually much better than this! Forgive me? 😉",
      "I'm really sorry! Tell me what punishment fits the crime? 😇"
    ],
    romantic: [
      "I'm truly sorry, sweetheart. The last thing I ever want to do is upset you. Please forgive me.",
      "I'm so sorry for my carelessness, my love. You mean the world to me.",
      "I hate making you feel this way. I'm really sorry, and I promise to do better."
    ],
    funny: [
      "I blame my keyboard, mercury retrograde, and a lack of tea! 😂 Really sorry though!",
      "I have officially demoted myself for the day. Forgive me please!",
      "I'm putting myself in timeout! So sorry about that!"
    ]
  },
  continue: {
    friendly: [
      "By the way, what have you been up to lately? Anything exciting?",
      "That reminds me, how did that thing you were working on turn out?",
      "Tell me more! How has the week been treating you so far?"
    ],
    polite: [
      "On that note, I wanted to ask how your recent project has been progressing.",
      "May I ask what your thoughts are on this matter?",
      "I would love to hear your perspective when you have a moment."
    ],
    professional: [
      "Following up on our discussion, could you share the latest timeline update?",
      "In addition to this, I'd like to touch base on our deliverables for this quarter.",
      "To keep this moving forward, what are our designated next action items?"
    ],
    confident: [
      "Let's dive a little deeper into this. What's the main blocker right now?",
      "I think this has huge potential. What's our next big move?",
      "Awesome momentum. Where do we go from here?"
    ],
    casual: [
      "Btw, how's life otherwise? What's the scene?",
      "So what else is new with you these days?",
      "Catch me up, what have you been binge-watching lately?"
    ],
    flirty: [
      "So besides being ridiculously good-looking, what do you do for fun? 😉",
      "I could honestly chat with you all night. What's your secret?",
      "Tell me something intriguing about yourself that not many people know."
    ],
    romantic: [
      "I love hearing your thoughts. Tell me more about what's on your heart today.",
      "Every time we talk, I just feel closer to you. How was the rest of your evening?",
      "I miss your voice. Tell me about your day!"
    ],
    funny: [
      "Quick question: on a scale of 1 to 10, how chaotic is your week so far? 😂",
      "Are you also pretending to work while looking busy, or is that just me?",
      "If we were trapped on a desert island, what's the first thing you'd complain about?"
    ]
  },
  decline: {
    friendly: [
      "I would really love to, but I'm tied up with something else right now. Raincheck soon?",
      "Wish I could make it! Sadly I have prior commitments. Let's catch up next time!",
      "Thanks so much for thinking of me! I won't be able to join today, but soon for sure."
    ],
    polite: [
      "Thank you kindly for the invitation. Unfortunately, I am unable to attend due to prior obligations.",
      "I truly appreciate the thought, but regrettably, I will have to pass this time.",
      "Thank you for considering me. I am currently unable to take this on, but I appreciate your understanding."
    ],
    professional: [
      "Thank you for reaching out. Unfortunately, due to existing bandwidth constraints, I cannot commit to this at present.",
      "I appreciate the opportunity, however my schedule does not permit taking on additional initiatives right now.",
      "Thank you for keeping me in the loop. Regrettably, I will be unable to participate on this occasion."
    ],
    confident: [
      "I won't be able to commit to this right now as my plate is full, but I appreciate the offer.",
      "I have to pass on this one to stay focused on ongoing priorities. Thanks for understanding!",
      "I won't be able to make it this time, but definitely keep me posted on future plans."
    ],
    casual: [
      "Ah shoot, can't make it this time! Next time for sure.",
      "Gotta skip this one, fam! Super swamped today.",
      "Won't be able to join today, but have a blast without me!"
    ],
    flirty: [
      "I'd love to say yes, but my schedule is playing hard to get today! 😉 Next time?",
      "You almost had me! I can't today, but you can definitely make it up to me later.",
      "I'm busy today, but I'm definitely saving a raincheck with your name on it."
    ],
    romantic: [
      "I wish I could be there with you today, sweetheart. My heart is with you, even if I can't attend.",
      "I'm so sorry I have to miss this, my love. I'll make it up to you as soon as we're together.",
      "Nothing would make me happier than being by your side, but duty calls today. Thinking of you always."
    ],
    funny: [
      "My couch and blanket have issued a strict lockdown today! 😂 Raincheck please?",
      "My introversion battery is currently sitting at 2%! Must recharge before social contact.",
      "I'd love to, but my bed just filed a formal grievance against me leaving the house!"
    ]
  },
  professional: {
    friendly: [
      "Thanks for sending this over! I'll take a quick look and get back to you by this afternoon.",
      "Got it! Thanks for flagging this. I'll coordinate with the team and keep you posted.",
      "Appreciate the update! Let me know if there's anything urgent needing my attention."
    ],
    polite: [
      "Thank you for the update. I have duly noted the points and will revert shortly.",
      "I appreciate you bringing this to my notice. I will review and share my feedback soon.",
      "Thank you for your prompt response. We will proceed as per the agreed parameters."
    ],
    professional: [
      "Acknowledging receipt of the document. I will review and share comprehensive feedback by EOD.",
      "Thank you for the update. I am aligned with the proposed agenda and will share relevant deliverables.",
      "Understood. Let us schedule a brief sync to finalize the remaining action items."
    ],
    confident: [
      "Received and reviewed. The strategy looks solid. Let's proceed with execution.",
      "Got it. I'm taking ownership of this step and will update everyone once completed.",
      "Looks good to go. We're on track to meet the deadline."
    ],
    casual: [
      "Noted! On it right away.",
      "Gotcha! Will review shortly.",
      "Sounds like a plan! Will ping you once done."
    ],
    flirty: [
      "Well, handling this will be the easiest thing I do today—working with you is always a treat! 😉",
      "Consider it done! Don't work too hard though, someone needs to keep their charm intact.",
      "Got your message! Always happy to see your name in my inbox."
    ],
    romantic: [
      "Proud of all your hard work! Make sure to take a break and drink some water today, sweetheart.",
      "You're doing amazing! Can't wait for the workday to end so we can catch up.",
      "Cheering for you from here, love! You've got this."
    ],
    funny: [
      "Received! Reading this with coffee in one hand and hope in the other! 😂",
      "Understood! Adding this to my ever-growing list of adulting responsibilities.",
      "Roger that! Working on it before my Wi-Fi decides to take an unannounced break."
    ]
  },
  dating: {
    friendly: [
      "It's really nice getting to know you! What does your ideal weekend look like?",
      "You have such good taste! What kind of music or movies are you into?",
      "Haha I love that! You seem to have a really refreshing energy."
    ],
    polite: [
      "It has been a pleasure talking with you. I hope you are having a wonderful evening.",
      "Thank you for sharing that with me. It was truly lovely connecting with you.",
      "You have a very thoughtful perspective. It's really nice conversing with you."
    ],
    professional: [
      "It was great connecting with you. I appreciate our meaningful conversation.",
      "Thank you for the pleasant chat. Looking forward to our next interaction.",
      "A pleasure speaking with you. Wishing you a wonderful week ahead."
    ],
    confident: [
      "I really enjoy our vibe. We should definitely grab a coffee sometime soon.",
      "You're quite intriguing. Tell me the story behind your favorite hobby.",
      "I have a feeling we'd have a lot of fun together in person. What do you think?"
    ],
    casual: [
      "Haha love that! Total mood.",
      "Honestly same! So what's your go-to weekend plan?",
      "That's dope. You've got great taste!"
    ],
    flirty: [
      "I'm convinced you're trouble, but I'm willing to take the risk. 😉",
      "Are you always this charming, or did you turn it on just for me?",
      "If you're half as cute in person as your messages, I might be in trouble."
    ],
    romantic: [
      "Talking to you is easily the highlight of my day. You have such a beautiful soul.",
      "I really cherish these conversations with you. You make me smile without even trying.",
      "Every time I hear from you, my day instantly gets better."
    ],
    funny: [
      "Are you a magician? Because whenever you text, everyone else's messages disappear! 😂",
      "I was going to say something smart, but talking to you made me forget my words! 😜",
      "Full disclosure: I checked my phone three times just to see if you replied!"
    ]
  }
};

// Hindi / Hinglish Common Keywords & Phrases Dictionary
export const PHRASE_MATCHERS = [
  {
    patterns: ['kya kar rahe ho', 'kya kr rhe ho', 'kya kar rahi ho', 'kya kar rhe', 'what are you doing'],
    friendly: "Hey! Just wrapping up some tasks. How about you, what are you up to?",
    casual: "Not much, just chilling. You?",
    flirty: "Just thinking about you, obviously. 😉 What are you doing?",
    romantic: "Just wishing you were here with me right now. How was your day?",
    professional: "Hello! I am currently working on today's deliverables. How can I assist you?",
    polite: "I am having a quiet evening at home. Hope you are enjoying your day as well."
  },
  {
    patterns: ['kaha ho', 'kahan ho', 'kidhar ho', 'where are you'],
    friendly: "I'm on my way! Should be there in a little bit.",
    casual: "Almost there! Hit some traffic.",
    flirty: "Right where you left me, waiting for your next text! 😉",
    romantic: "Physically at home, but mentally right next to you.",
    professional: "I am currently at my desk / in a meeting. I will be available shortly.",
    polite: "I am currently en route and should arrive momentarily."
  },
  {
    patterns: ['kaisa chal raha hai', 'kaisa h', 'sab kaisa hai', 'how is it going', 'sab theek'],
    friendly: "Everything is going great! How are things on your end?",
    casual: "Pretty chill, can't complain! What about you?",
    flirty: "Better now that you're asking! How's your day treating you?",
    romantic: "Everything feels brighter when I get to talk to you.",
    professional: "Everything is progressing smoothly according to schedule. Thank you for checking.",
    polite: "All is well here, thank you very much for asking. I hope the same for you."
  },
  {
    patterns: ['kal mil sakte hain', 'kal mile', 'milna hai', 'can we meet', 'meet tomorrow'],
    friendly: "I'd love to! What time and place were you thinking?",
    casual: "Yeah for sure, I'm down! Drop me the spot.",
    flirty: "I've been waiting for you to ask! Coffee or dinner? 😉",
    romantic: "Nothing would make me happier. Tell me when and where, I'll be there.",
    professional: "Yes, I have availability tomorrow afternoon. Would 3:00 PM work for a brief meeting?",
    polite: "Certainly, that would be wonderful. Please let me know what time suits your schedule best."
  },
  {
    patterns: ['late ho jaunga', 'late ho gaya', 'der ho jayegi', 'running late', 'i will be late'],
    friendly: "Hey, running about 15 minutes late due to traffic! So sorry, see you super soon.",
    casual: "Running a bit behind schedule! Hold tight, on my way.",
    flirty: "Running a few minutes late, but I promise I'm worth the wait! 😉",
    romantic: "So sorry my love, got held up a little. Hurrying to see you!",
    professional: "Apologies for the delay. I am held up in unexpected transit and will join 10 minutes past.",
    polite: "Please accept my apologies; I am delayed and will arrive as promptly as possible."
  },
  {
    patterns: ['help chahiye', 'madad chahiye', 'ek kaam tha', 'need help', 'favor'],
    friendly: "Sure thing! Tell me what's up, happy to help however I can.",
    casual: "Yeah bro, shoot! What do you need?",
    flirty: "Your personal superhero reporting for duty! What do you need? 😉",
    romantic: "Always here for you, whatever you need. Tell me how I can help.",
    professional: "Certainly. Please provide the relevant details and I will assist you promptly.",
    polite: "Of course, I would be pleased to help. Please let me know the particulars."
  },
  {
    patterns: ['sundar lag rahi ho', 'khoobsurat', 'looking good', 'gorgeous', 'pretty', 'cute'],
    friendly: "You look fantastic! That outfit really suits you.",
    casual: "Looking fresh! Love the vibe.",
    flirty: "You look absolutely stunning. Seriously, my jaw dropped! 😍",
    romantic: "You are the most breathtaking person in the world to me.",
    professional: "You look very sharp and well-presented today.",
    polite: "You look very lovely today, what a wonderful photo."
  },
  {
    patterns: ['baat karni hai', 'urgent baat', 'call me', 'free ho', 'phone karo'],
    friendly: "Hey, I'm a bit tied up right now. Can I ring you back in 20 minutes?",
    casual: "In the middle of something! Ping you soon.",
    flirty: "I always have time to hear your sweet voice! Calling you right now. 😉",
    romantic: "I'd love nothing more. Let me call you as soon as I step out.",
    professional: "I am currently engaged in a prior discussion. May I return your call at 4:00 PM?",
    polite: "I am momentarily unavailable, but I shall return your call as soon as I am free."
  },
  {
    patterns: ['nahi aa paunga', 'nahi aa sakta', 'nahi aa paungi', 'urgent kaam', 'cancel', 'cant make it', 'cannot come'],
    friendly: "Hey, super sorry but I won't be able to make it today due to some urgent personal work! Let's catch up soon.",
    casual: "Hey, swamped with some urgent stuff today so can't make it! Raincheck for sure.",
    flirty: "I really wanted to see you today, but got held up with urgent work! You're definitely making it up to me next time though. 😉",
    romantic: "So heartbroken that I can't be with you today due to sudden urgent work. Thinking of you and seeing you very soon, my love.",
    professional: "Please accept my apologies as I will be unable to attend today due to urgent unforeseen commitments. Thank you for your kind understanding.",
    polite: "I sincerely apologize, but due to an unexpected commitment, I will be unable to join today. I truly appreciate your understanding."
  },
  {
    patterns: ['leave approve', 'chhutti', 'leave request', 'holiday'],
    friendly: "Hey, just dropping a quick note that I'll be taking leave. Will catch up on everything once back!",
    casual: "Taking the day off! Will ping you guys once back.",
    flirty: "Taking some time off to recharge my charm! Back soon. 😉",
    romantic: "Taking some time off so we can spend some sweet moments together soon.",
    professional: "Dear Sir/Ma'am, I kindly request approval for my leave. All my current handover items have been updated.",
    polite: "I would be grateful if you could kindly approve my leave request for the specified dates. Thank you very much."
  }
];

// Fallback dynamic tone transform engine when arbitrary text is submitted
export function transformArbitraryText(text, tone, platform) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();

  // If text mentions sorry or apologetic words
  if (lower.includes('sorry') || lower.includes('maaf')) {
    if (tone === 'polite' || tone === 'professional') {
      return "I sincerely apologize for the inconvenience and appreciate your patience and understanding.";
    }
    if (tone === 'flirty') {
      return "So sorry about that! I promise to make it up to you with a coffee soon. 😉";
    }
    return "Hey, really sorry about that! Hope you understand, let me know if we can work around it.";
  }

  // If text mentions thank you or gratitude
  if (lower.includes('thank') || lower.includes('shukriya') || lower.includes('dhanyawad')) {
    if (tone === 'professional') {
      return "Thank you very much for your time and continued support. Looking forward to our next steps.";
    }
    if (tone === 'flirty') {
      return "Aww thank you! You just made my entire day. 😉";
    }
    return "Thanks a ton! Really appreciate your help and support.";
  }

  // General natural conversions
  if (tone === 'polite') {
    return `I would like to kindly update you regarding this: "${trimmed}". Thank you for your kind understanding.`;
  }
  if (tone === 'professional') {
    return `Good day. Regarding the latest update: "${trimmed}". Please let me know if any further details are required.`;
  }
  if (tone === 'flirty') {
    return `Just had to share this with you: "${trimmed}". Always thinking of you! 😉`;
  }
  if (tone === 'romantic') {
    return `Thinking of you: "${trimmed}". Can't wait until we talk again, sweetheart. ❤️`;
  }

  return `Hey! Just wanted to share: "${trimmed}". Hope that sounds good to you!`;
}
