// Replyza Message Generation Service
// Handles incoming message analysis, situation templates,
// keyword phrase matching, tone adaptations, multilingual translation, and AI logic.

import { SITUATION_TEMPLATES, PHRASE_MATCHERS, transformArbitraryText } from '../data/templateData';

export const SUPPORTED_REPLY_LANGUAGES = [
  { code: 'hi_latn', label: 'Hinglish', flag: '🇮🇳', native: 'Hinglish' },
  { code: 'en', label: 'Pure English', flag: '🇬🇧', native: 'English' },
  { code: 'hi', label: 'हिंदी (Hindi)', flag: '🕉️', native: 'हिंदी' },
];

/**
 * Supported Indian States / Regional Cultural Vibes.
 * Adapts conversational nuances, tone, warmth and references without language barriers.
 */
export const SUPPORTED_REGIONAL_VIBES = [
  {
    id: 'all_india',
    label: 'All-India',
    emoji: '🇮🇳',
    desc: 'Natural Casual Chat',
    tip: 'Balanced modern conversational rhythm with a 100% natural, authentic human feel.'
  },
  {
    id: 'delhi',
    label: 'Delhi / NCR',
    emoji: '🏙️',
    desc: 'Urban & Confident',
    tip: 'Delhi Vibe: Confident, fast-paced street-smart banter with lively city charm.'
  },
  {
    id: 'kashmir',
    label: 'Kashmir',
    emoji: '🏔️',
    desc: 'Warm & Poetic',
    tip: 'Kashmiri Vibe: Gentle, poetic, respectful warmth and serene conversational tone.'
  },
  {
    id: 'punjab',
    label: 'Punjab',
    emoji: '🌾',
    desc: 'Lively & Warm',
    tip: 'Punjab Vibe: High-spirited, warm, affectionate, and cheerful conversational energy.'
  },
  {
    id: 'mumbai',
    label: 'Mumbai',
    emoji: '🌊',
    desc: 'Chill & Witty',
    tip: 'Mumbai Vibe: Chill, breezy, fast-paced and witty coastal city banter.'
  },
  {
    id: 'bangalore',
    label: 'Bangalore',
    emoji: '☕',
    desc: 'Cafe & Urban Chill',
    tip: 'Bangalore Vibe: Relaxed cafe culture, smart urban casual tone, and weekend energy.'
  },
  {
    id: 'lucknow',
    label: 'UP / Lucknow',
    emoji: '🪷',
    desc: 'Courteous & Polite',
    tip: 'Lucknow Vibe: Polite, respectful charm with courteous wit and graceful phrasing.'
  },
  {
    id: 'kolkata',
    label: 'Kolkata',
    emoji: '🎨',
    desc: 'Sweet & Cultured',
    tip: 'Kolkata Vibe: Cultured, sweet, and artistic conversational warmth.'
  }
];

/**
 * Texting styles (Anti-AI Texting Engine)
 * Natural mix of short chat abbreviations (h, nhi, rha, yr, btao) + proper words.
 */
export const SUPPORTED_TEXT_STYLES = [
  {
    id: 'natural_slang',
    label: 'Natural Chat Slang',
    emoji: '⚡',
    badge: '100% Non-AI Look',
    desc: 'Authentic modern texting shortcuts and natural conversational flow'
  },
  {
    id: 'clean',
    label: 'Standard / Clean',
    emoji: '✍️',
    badge: 'Standard',
    desc: 'Proper spelling, full words, and grammatical phrasing'
  }
];

/**
 * Realistic human chat transformer.
 * Converts textbook robotic Hinglish into natural human texting:
 * Replaces auxiliary words with natural shortcuts ("h", "nhi", "rha", "yr", "btao")
 * while keeping nouns, verbs, and keywords completely proper ("dinner", "coffee", "urgent", "location").
 */
export function humanizeToNaturalChat(text, lang = 'hi_latn', textStyle = 'natural_slang') {
  if (!text || typeof text !== 'string') return text;
  if (lang !== 'hi_latn') return text; // Preserve Devanagari Hindi and Pure English
  if (textStyle !== 'natural_slang') return text;

  let res = text;

  const contractions = [
    [/\bhai\b/g, 'h'],
    [/\bhain\b/g, 'h'],
    [/\bnahi\b/g, 'nhi'],
    [/\braha\b/g, 'rha'],
    [/\brahe\b/g, 'rhe'],
    [/\brahi\b/g, 'rhi'],
    [/\bkar raha\b/g, 'kr rha'],
    [/\bkar rahe\b/g, 'kr rhe'],
    [/\bkar rahi\b/g, 'kr rhi'],
    [/\bkaro\b/g, 'kro'],
    [/\bkarein\b/g, 'krein'],
    [/\bkarna\b/g, 'krna'],
    [/\bbatao\b/g, 'btao'],
    [/\bbataiye\b/g, 'btaiye'],
    [/\bbohot\b/g, 'bhot'],
    [/\bbahut\b/g, 'bhot'],
    [/\btheek\b/g, 'thik'],
    [/\bkahan\b/g, 'kaha'],
    [/\bwaise\b/g, 'wse'],
    [/\byaar\b/g, 'yr'],
    [/\bplease\b/g, 'plz']
  ];

  for (const [pattern, replacement] of contractions) {
    res = res.replace(pattern, replacement);
  }

  return res;
}

/**
 * Curated Regional Replies Catalog for Indian States / Regions.
 * Gives realistic local flavor, nuances, warmth & slang without alienating local language words.
 */
export const REGIONAL_CATALOG = {
  kashmir: {
    name: 'Kashmir',
    emoji: '🏔️',
    flavorDesc: 'Warm, poetic, respectful & gentle warmth',
    badge: '🏔️ Kashmir Vibe',
    scenarios: {
      meet: {
        flirty: [
          { text: "Aapke wahan toh mausam waise hi bhot haseen hoga... chalein kal shaam ko coffee pe? ❄️☕😉", tag: 'Charming & Sweet' },
          { text: "Main toh bas isi baat ka wait kr rha tha! Thandi shaam aur aapke sath garam kehwa ya coffee, perfect combination! ✨", tag: 'Poetic' },
          { text: "Aapke sath toh anytime! Bas btao kahan aana h, aapki smile dekh kar din ban jayega. 😉", tag: 'Warm & Gentle' }
        ],
        friendly: [
          { text: "Bilkul chalte h! Itne pyare mausam me ek warm coffee toh banti h. Time btao aap! ☕", tag: 'Enthusiastic' },
          { text: "Done deal! Kafi time ho gaya aapse baatein kiye hue, kal shaam done krte h.", tag: 'Warm' },
          { text: "Bohot achha plan h! Garam chai peete hue sukoon se baatein krte h. Location share kr dena.", tag: 'Peaceful' }
        ],
        funny: [
          { text: "Garam coffee aur achhi baatein? Is pyare offer ko koi kaise mana kr sakta h! 😂 Time btao.", tag: 'Witty' },
          { text: "Agar itni thand me bahar nikal rha hu toh samjho baat bhot special h! 😜 Time confirm kro.", tag: 'Playful' },
          { text: "Done deal! Par shart ye h ki treats me koi kanjoosi nhi hogi! 😜☕", tag: 'Teasing' }
        ],
        professional: [
          { text: "Haanji, kal afternoon me main bilkul available hu. Kya 3:00 PM aapke anusaar theek rahega?", tag: 'Formal & Polite' },
          { text: "Zaroor, meeting schedule kr lete h. Kripya samay aur sthan batayein.", tag: 'Courteous' },
          { text: "Bilkul, kal milte h. Calendar invite bhej dijiye.", tag: 'Crisp' }
        ]
      },
      doing: {
        flirty: [
          { text: "Bas yahan baithe baithe aapke baare me hi soch rha tha... aap btao wahan ka mausam aur din kaisa h? ❄️✨", tag: 'Charming' },
          { text: "Aisa kuch nhi jo aapke ek pyare se message se ruk na sake! ✨ Kya plan h?", tag: 'Sweet' },
          { text: "Aapke text ka hi intezaar tha! Aur btao aaj ka din kaisa rha? 😉", tag: 'Playful' }
        ],
        friendly: [
          { text: "Bas thand me garam chai peete hue thoda kaam kr rha tha. Aapka din kaisa ja rha h? 😊", tag: 'Warm & Cozy' },
          { text: "Bas chill kr rha tha! Aap sunao, kya naya chal rha h wahan?", tag: 'Casual' },
          { text: "Abhi just free hua! Sahi time pe message kiya, kya chal rha h?", tag: 'Engaging' }
        ],
        funny: [
          { text: "Razai me baith kar duniya jeetne ki planning kr rha tha! 😂 Aap btao kya chal rha h?", tag: 'Humorous' },
          { text: "Phone scroll krke bore ho rha tha, achha hua aapne text kr diya! 😂", tag: 'Relatable' },
          { text: "Bhot busy dikhne ki acting chal rahi thi! 😜 Aap sunao kya scene h?", tag: 'Witty' }
        ],
        professional: [
          { text: "Hello! Aaj ke priority deliverables complete kr rha hu. Main aapki kaise madad kr sakta hu?", tag: 'Clear' },
          { text: "Filhal ek project par kaam chal rha h. Kripya btaiye kya update h.", tag: 'Focused' }
        ]
      },
      where: {
        flirty: [
          { text: "Yahi hu! Kash wahan ke khoobsurat mausam me hota aapke paas... btao kahan milna h? 😉", tag: 'Charming' },
          { text: "Aapke khayalon ke paas! 😉 Btao kahan aana h?", tag: 'Flirty' },
          { text: "Aapke text ka wait kr rha tha! Kahan bula rhe ho? ✨", tag: 'Playful' }
        ],
        friendly: [
          { text: "Raste me hi hu! Thoda sa rush h, bas 5-10 minute me spot par pahunch rha hu.", tag: 'Quick Update' },
          { text: "Ghar par hi hu! Btao kya plan ban rha h?", tag: 'Direct' },
          { text: "Bas nikal hi rha hu! Location confirm kr do.", tag: 'On the way' }
        ],
        funny: [
          { text: "Garam chai aur sukoon ki talaash me bhatak rha tha! 😂 Kahan aana h btao?", tag: 'Humorous' },
          { text: "GPS ke hisaab se toh sahi jagah hu, baaki bhagwan bharose! 😜", tag: 'Witty' }
        ]
      },
      thanks: {
        flirty: [
          { text: "Most welcome! Par is pyari si help ke badle ek coffee udhaar rhi aapke upar ☕😉", tag: 'Playful' },
          { text: "Aapke liye toh kuch bhi! Help pasand aayi toh bas ek pyari smile bhej do ✨", tag: 'Charming' }
        ],
        friendly: [
          { text: "Arey shukriya kaisa! Khushi hui ki kaam aa saka. Kabhi bhi koi zaroorat ho toh batana 😊", tag: 'Warm' },
          { text: "No worries at all! Aapke liye hamesha ready.", tag: 'Supportive' }
        ],
        funny: [
          { text: "Shukriya ki jagah ek pyali garam kehwa ya chai pila dena bas! 😂", tag: 'Humorous' },
          { text: "Mention not! Mera naam hi h kaam aana 😜", tag: 'Teasing' }
        ]
      },
      compliment: {
        flirty: [
          { text: "Aapki tareef ke liye shukriya... wse aapki smile wahan ki vadiyon se bhi zyada haseen h! ✨😍", tag: 'Heartfelt' },
          { text: "Aap jaise khoobsurat insaan se ye sunkar sach me din ban gaya! 😉", tag: 'Charming' }
        ],
        friendly: [
          { text: "Haha thank you so much! Itne pyare shabdon ne sach me dil khush kr diya 😊", tag: 'Warm' },
          { text: "Thanks a lot! Really appreciate it.", tag: 'Appreciative' }
        ],
        funny: [
          { text: "Itni tareef? Kahin main sapna toh nhi dekh rha thand me! 😂 Thx a lot!", tag: 'Humorous' },
          { text: "Kahi nazar na lag jaye, nimbu-mirchi bhej do! 😜", tag: 'Witty' }
        ]
      },
      late: {
        friendly: [
          { text: "Sorry yr, thoda traffic me phasa hu, lagbhag 15 min late ho jaunga! Super soon milte h.", tag: 'On the way' },
          { text: "Raste me thoda rush h! Bas 10-15 minute me pahunch rha hu, thoda wait krna please.", tag: 'Traffic update' }
        ],
        flirty: [
          { text: "Thoda late ho rha hu, par promise intezaar ka fal meetha hoga! 😉", tag: 'Flirty' },
          { text: "Traffic ne rok rakha h par mera dhyan bas aapke paas h! Jaldi milte h ✨", tag: 'Charming' }
        ]
      },
      cancel: {
        friendly: [
          { text: "Sorry yr, aaj aana mushkil hoga thoda urgent kaam aa gaya h. Next time pakka milte h!", tag: 'Raincheck' },
          { text: "Bhot man tha milne ka par sudden kaam aa gaya! Please bura mat manna, jaldi milte h.", tag: 'Apologetic' }
        ],
        flirty: [
          { text: "Aapse mil nahi paya iska bhot dukh h! Agli baar milkar double compensate krunga 😉", tag: 'Sweet' }
        ]
      }
    }
  },
  delhi: {
    name: 'Delhi / NCR',
    emoji: '🏙️',
    flavorDesc: 'Swag, energetic slang, street-smart & Momos/CP vibe',
    badge: '🏙️ Delhi Slang',
    scenarios: {
      meet: {
        flirty: [
          { text: "Main toh wait hi kr rha tha ki aap pucho! CP me mast coffee ya Hauz Khas me dinner? 😉☕", tag: 'Swag & Sweet' },
          { text: "Done deal boss! Apni favorite spot btao aur chalte h, gedi bhi ho jayegi. ✨", tag: 'Confident' },
          { text: "Aapke sath toh anytime! Bas btao kidhar aana h, scene set krte h. 😉", tag: 'Playful' }
        ],
        friendly: [
          { text: "Arey scene kya h phir kal ka? Bilkul chalte h, btao kidhar aana h! ☕", tag: 'High Energy' },
          { text: "Done h bhai! Kal shaam ko milte h, location bhej dena.", tag: 'Direct' },
          { text: "Super down yr! Bhot din ho gye mile hue, CP ya cyber hub pe chill krte h.", tag: 'Warm' }
        ],
        funny: [
          { text: "Sirf tabhi chalunga agar achhe momos aur coffee hogi! Just kidding, time btao yr! 🍕", tag: 'Humorous' },
          { text: "Free coffee aur wo bhi aapke sath? Mana krne ka sawal hi nhi uthta 😂 Bill split ya aapki treat? 😜", tag: 'Witty' },
          { text: "Done deal! Delhi ke traffic se bachke time pe pahunch jana bas. 😜", tag: 'Teasing' }
        ],
        professional: [
          { text: "Haanji, kal afternoon me main available hu. Kya 3:00 PM theek rahega?", tag: 'Clear & Crisp' },
          { text: "Bilkul, meeting fix krte h. Kripya samay aur sthan confirm kr dijiye.", tag: 'Formal' }
        ]
      },
      doing: {
        flirty: [
          { text: "Bas aapke baare me hi soch rha tha obviously 😉 Aap btao kya chal rha h Delhi me?", tag: 'Charming' },
          { text: "Aisa kuch nhi jo aapke ek message se disturb na ho sake! ✨ Kya plan h?", tag: 'Intriguing' }
        ],
        friendly: [
          { text: "Bhai bas chill scene h, kaam nipta rha tha. Aap sunao kya naya h?", tag: 'Casual' },
          { text: "Abhi just free hua yr! Sahi time pe text kiya, kya chal rha h?", tag: 'Engaging' }
        ],
        funny: [
          { text: "Bhot busy dikhne ki acting kr rha hu yr! 😂 Aap btao kya scene h?", tag: 'Humorous' },
          { text: "Phone scroll krke bore ho rha tha, achha hua aapne text kr diya! 😂", tag: 'Relatable' }
        ]
      },
      where: {
        flirty: [
          { text: "Yahi hu yr, aapke text ka wait kr rha tha! 😉 Kidhar ho aap?", tag: 'Playful' },
          { text: "Aapke dil ke paas! 😉 Btao kidhar aana h?", tag: 'Flirty' }
        ],
        friendly: [
          { text: "Bas pahunch rha hu! Delhi ke traffic me phasa tha, 5-10 min me milte h.", tag: 'Quick Update' },
          { text: "Ghar pe hi hu yr! Btao kya scene ban rha h?", tag: 'Direct' }
        ],
        funny: [
          { text: "Delhi ke jam me dhoondh lo mjhe! 😂 Bas 2 min me spot pe.", tag: 'Humorous' },
          { text: "Apni hi duniya me khoya hua tha yr! Kahan aana h btao 😂", tag: 'Witty' }
        ]
      },
      thanks: {
        flirty: [
          { text: "Most welcome! Par ab aapke upar ek coffee udhaar h CP me ☕😉", tag: 'Playful' },
          { text: "Aapke liye toh kuch bhi yr! Smile bhej do ek mast ✨", tag: 'Charming' }
        ],
        friendly: [
          { text: "Arey koi baat nhi yr! Dilli wale h, hamesha ready h help ke liye 😊", tag: 'Warm' },
          { text: "Mention not bhai! Kabhi bhi koi zaroorat ho toh batana.", tag: 'Direct' }
        ],
        funny: [
          { text: "Shukriya chhod, mast chole bhature ya momos khila de! 😂", tag: 'Humorous' },
          { text: "Cash aur pizza bhi accept krta hu waise main! 😜", tag: 'Witty' }
        ]
      },
      compliment: {
        flirty: [
          { text: "Aap jaise khoobsurat insaan se ye sunkar din ban gaya yr! 😉", tag: 'Charming' },
          { text: "Aapki nazar me hi jadoo h jo main achha lag rha hu! ✨", tag: 'Flirtatious' }
        ],
        friendly: [
          { text: "Arey thank you so much yr! Poora din bana diya aapne.", tag: 'Warm' },
          { text: "Thanks a lot yr! Really appreciate the love.", tag: 'Chill' }
        ],
        funny: [
          { text: "Sara credit achhi lighting aur mom ke genes ko jata h! 😂", tag: 'Humorous' },
          { text: "Nazar na lage bhai, nimbu mirchi bhej do! 😜", tag: 'Witty' }
        ]
      },
      late: {
        friendly: [
          { text: "Sorry yr, Delhi ke traffic me bura fas gaya! 15 min late ho jaunga, super soon milte h.", tag: 'On the way' },
          { text: "Jam bhot tagda h yr! Bas 10-15 minute me pahunch rha hu, wait krna thoda.", tag: 'Traffic update' }
        ],
        flirty: [
          { text: "Traffic ne rok rakha h par dhyan bas aapke paas h! Bhot jaldi milte h 😉", tag: 'Charming' }
        ]
      },
      cancel: {
        friendly: [
          { text: "Sorry yr, aaj aana mushkil hoga achanak urgent kaam fas gaya! Next time pakka milte h.", tag: 'Raincheck' },
          { text: "Bhot man tha milne ka yr par sudden kaam aa gaya! Agle weekend pakka done krein?", tag: 'Casual' }
        ],
        flirty: [
          { text: "Aaj aapse mil nahi paya iska bhot afsos h! Next time treat meri taraf se 😉", tag: 'Sweet' }
        ]
      }
    }
  },
  punjab: {
    name: 'Punjab / Chandigarh',
    emoji: '🌾',
    flavorDesc: 'Warm, lively, affectionate & high-spirited ("veere/ji")',
    badge: '🌾 Punjab Vibe',
    scenarios: {
      meet: {
        flirty: [
          { text: "Main toh pehle se ready baitha tha ji! Bas aapka intezaar tha... coffee ya dinner done karein kal? 😉✨", tag: 'Affectionate' },
          { text: "Aap bulao aur hum na aayein, aisa ho sakta h bhala? Btao kahan aana h ji! 🔥😉", tag: 'Charming' },
          { text: "Done deal ji! Apni favorite spot btao, kal ka din aapke naam! ✨", tag: 'Playful' }
        ],
        friendly: [
          { text: "Arey 100% done veere! Btao kahan milna h, scene set krte h kal shaam ka! ☕🔥", tag: 'Lively' },
          { text: "Balle balle, done deal! Kal milte h pakka, time aur jagah share kr dena ji.", tag: 'Warm' },
          { text: "Bhot din ho gye mile hue yaar! Kal shaam gedi route ya coffee pe milte h.", tag: 'Direct' }
        ],
        funny: [
          { text: "Coffee chaddo ji, seedha mast khana peena done krte h! 😂 Btao kitne baje milna h?", tag: 'Foodie Fun' },
          { text: "Free coffee? Punjabi kabhi mana thodi krte h! 😂 Time btao ji.", tag: 'Witty' },
          { text: "Done deal! Par bill kaun pay krega pehle hi decide kr lete h! 😜", tag: 'Teasing' }
        ],
        professional: [
          { text: "Haanji, kal afternoon me main available hu. Kya 3:00 PM theek rahega ji?", tag: 'Formal' },
          { text: "Bilkul, meeting fix krte h. Kripya samay aur sthan confirm karein ji.", tag: 'Courteous' }
        ]
      },
      doing: {
        flirty: [
          { text: "Bas ji aapke baare me hi soch rahe the, sach me! 😉 Tussi sunao kya chal rha h?", tag: 'Charming' },
          { text: "Aapke text ka hi intezaar tha ji! Din kaisa rha aapka? ✨", tag: 'Warm' }
        ],
        friendly: [
          { text: "Bas chill kr rahe the ji! Sahi time pe message kiya, kya haal chaal?", tag: 'Friendly' },
          { text: "Kaam wrap up kr rahe the veere! Aap sunao kya chal rha h?", tag: 'Casual' }
        ],
        funny: [
          { text: "Phone scroll krke time pass chal rha tha ji! 😂 Aap btao kya chal rha h?", tag: 'Humorous' }
        ]
      },
      where: {
        flirty: [
          { text: "Yahin aas paas hi hu ji, aapke message ka wait kr rha tha! 😉 Kahan bula rhe ho?", tag: 'Playful' }
        ],
        friendly: [
          { text: "Bas raste vich hu ji! 5-10 minute me location pe pahunch rha hu.", tag: 'Quick Update' }
        ],
        funny: [
          { text: "Gedi marte marte raste me hu ji! 😂 Kahan aana h btao?", tag: 'Humorous' }
        ]
      },
      thanks: {
        flirty: [
          { text: "Dhanwaad ji! Par ab ek badhiya treat udhaar ho gayi aapke upar 😉☕", tag: 'Playful' }
        ],
        friendly: [
          { text: "Arey koi gall nahi ji! Apne hi bande h, hamesha ready h help ke liye! 😊", tag: 'Warm' }
        ],
        funny: [
          { text: "Thanks chaddo ji, ek cup kadak chai pila dena! 😂", tag: 'Humorous' }
        ]
      },
      compliment: {
        flirty: [
          { text: "Tussi itni pyari tareef karoge toh hum toh sharma hi jayenge! 😉❤️ Dhanwaad ji!", tag: 'Sweet' }
        ],
        friendly: [
          { text: "Arey dhanwaad ji! Poora din khush kar ditta tussi. Dil khush ho gaya! 😊", tag: 'Heartfelt' }
        ]
      },
      late: {
        friendly: [
          { text: "Sorry veere, thoda traffic me fas gaya! 15 minute vich pahunch rha hu, wait krna ji.", tag: 'On the way' }
        ]
      },
      cancel: {
        friendly: [
          { text: "Sorry ji, aaj aana mushkil hoga achanak zaroori kaam aa gaya! Next time pakka milte h ji.", tag: 'Apologetic' }
        ]
      }
    }
  },
  mumbai: {
    name: 'Mumbai',
    emoji: '🌊',
    flavorDesc: 'Bindaas, cutting chai & Marine Drive vibes ("sorted h boss")',
    badge: '🌊 Mumbai Vibe',
    scenarios: {
      meet: {
        flirty: [
          { text: "Aap bolo aur main na aau? Possible hi nhi h boss! Coffee ya Marine Drive pe cutting chai? 😉☕", tag: 'Bindaas Flirt' },
          { text: "Done deal! Bandstand ya chill cafe me baithte h... time btao kab nikalna h! ✨", tag: 'Charming' },
          { text: "Aapke sath toh anytime! Bas btao kidhar aana h, scene ekdum sorted h. 😉", tag: 'Confident' }
        ],
        friendly: [
          { text: "Scene ekdum sorted h boss! Kal shaam ko milte h, location bhej dena.", tag: 'Sorted' },
          { text: "Bilkul chalte h yaar! Tapri ki cutting chai ya mast cafe done krte h. ☕", tag: 'Casual' },
          { text: "Super plan! Bhot time ho gaya mile hue, kal shaam pakka milte h.", tag: 'Direct' }
        ],
        funny: [
          { text: "Agar cutting chai aur mast snacks milenge toh main abhi nikal rha hu! 😂 Time btao boss.", tag: 'Humorous' },
          { text: "Free treat? Mumbai me free kuch nhi milta, par aapke sath toh chalenge hi! 😂😜", tag: 'Witty' },
          { text: "Done deal! Bas local train aur traffic se pehle spot pe pahunch jana. 😜", tag: 'Teasing' }
        ],
        professional: [
          { text: "Haan, kal afternoon me main available hu. Kya 3:00 PM convenient rahega?", tag: 'Professional' },
          { text: "Sure, let's schedule the meeting. Kripya samay aur venue confirm karein.", tag: 'Formal' }
        ]
      },
      doing: {
        flirty: [
          { text: "Bas work nipta ke aapke baare me soch rha tha boss! 😉 Aap btao kya chal rha h?", tag: 'Charming' }
        ],
        friendly: [
          { text: "Bas chill scene h! Kaam wrap up kr rha tha. Aap sunao kya bolti public?", tag: 'Casual' }
        ],
        funny: [
          { text: "Pretend kr rha hu ki bhot busy hu! 😂 Aap btao kya chal rha h boss?", tag: 'Humorous' }
        ]
      },
      where: {
        flirty: [
          { text: "Yahi hu boss, aapke text ka intezaar tha! 😉 Kidhar aana h btao?", tag: 'Playful' }
        ],
        friendly: [
          { text: "Bas traffic me phasa tha boss, 10 min me spot pe pahunch rha hu!", tag: 'Quick Update' }
        ]
      },
      thanks: {
        flirty: [
          { text: "Most welcome! Par ab cutting chai udhaar h Marine Drive pe ☕😉", tag: 'Playful' }
        ],
        friendly: [
          { text: "Arey mention not boss! Apne hi log h, kabhi bhi call krna.", tag: 'Warm' }
        ]
      },
      compliment: {
        flirty: [
          { text: "Aapke muh se aisi tareef sunkar ekdum din jhakaas ho gaya! 😉✨", tag: 'Heartfelt' }
        ],
        friendly: [
          { text: "Arey thank you yaar! Ekdum dil garden-garden ho gaya aapka text dekh ke.", tag: 'Warm' }
        ]
      },
      late: {
        friendly: [
          { text: "Sorry boss, thoda traffic me phasa hu! 15 min late ho jaunga, bas nikal rha hu.", tag: 'Traffic update' }
        ]
      },
      cancel: {
        friendly: [
          { text: "Sorry boss, aaj thoda fas gaya urgent kaam me! Weekend pe 100% sorted krte h.", tag: 'Raincheck' }
        ]
      }
    }
  },
  bangalore: {
    name: 'Bangalore',
    emoji: '☕',
    flavorDesc: 'Techie chill, filter coffee & Koramangala cafe vibe',
    badge: '☕ Bangalore Vibe',
    scenarios: {
      meet: {
        flirty: [
          { text: "I was secretly hoping you'd ask! Filter coffee ya rooftop cafe? I'm totally in. ☕😉", tag: 'Smart Flirt' },
          { text: "Sounds like a plan! Church Street ya Koramangala me koi aesthetic spot pick kro. ✨", tag: 'Charming' },
          { text: "Anytime with you! Just let me know the spot, let's beat the traffic and chill. 😉", tag: 'Playful' }
        ],
        friendly: [
          { text: "Done deal! Indiranagar ya Koramangala me chill cafe chalte h. What time works?", tag: 'Direct' },
          { text: "Super down! Really needed a break, coffee and catchup sounds perfect. ☕", tag: 'Warm' },
          { text: "Sounds great! Drop the location and time, see you tomorrow.", tag: 'Casual' }
        ],
        funny: [
          { text: "If we can beat the Silk Board traffic, I'm 100% there! 😂 What time are we meeting?", tag: 'Humorous' },
          { text: "Did someone say coffee? As long as there's good vibes, count me in! 😜", tag: 'Witty' }
        ],
        professional: [
          { text: "Yes, I have availability tomorrow afternoon. Would 3:00 PM suit your calendar?", tag: 'Clear & Crisp' }
        ]
      },
      doing: {
        flirty: [
          { text: "Just finished work and was literally thinking about you! 😉 What are you up to?", tag: 'Charming' }
        ],
        friendly: [
          { text: "Just wrapped up for the day and chilling! What's new on your end?", tag: 'Casual' }
        ]
      },
      where: {
        friendly: [
          { text: "Stuck in a bit of traffic near the signal! Should be there in 10 mins.", tag: 'On the way' }
        ]
      },
      thanks: {
        friendly: [
          { text: "Anytime! Really glad I could help you out. 😊", tag: 'Warm' }
        ]
      },
      compliment: {
        friendly: [
          { text: "Haha thank you so much! You just made my entire day.", tag: 'Appreciative' }
        ]
      },
      late: {
        friendly: [
          { text: "Hey, running about 15 minutes late due to traffic! So sorry, see you super soon.", tag: 'Traffic update' }
        ]
      },
      cancel: {
        friendly: [
          { text: "Hey, super sorry but tied up with urgent work today! Let's catch up this weekend for sure.", tag: 'Raincheck' }
        ]
      }
    }
  },
  lucknow: {
    name: 'UP / Lucknow',
    emoji: '🪷',
    flavorDesc: 'Tehzeeb, courteous wit & sweet charm ("hum/aap")',
    badge: '🪷 Lucknowi Tehzeeb',
    scenarios: {
      meet: {
        flirty: [
          { text: "Hum toh bas isi intezaar me the ki aap kab kahenge! Hum bilkul hazir h... coffee ya shaam ki chai? ☕✨", tag: 'Tehzeeb & Charm' },
          { text: "Aap hukm karein aur hum na maanein? Kahiye kahan aur kis waqt hazir hona h! 😉", tag: 'Courteous Flirt' },
          { text: "Aapke sath baithne ka mauka hum kaise chhod sakte h! Jagah aap chuniye, waqt hum nikaal lenge. ✨", tag: 'Sweet' }
        ],
        friendly: [
          { text: "Bohot shandaar khayal h! Kahiye kahan aur kis waqt milna theek rahega? 😊", tag: 'Courteous' },
          { text: "Bilkul! Kal shaam ko milte h, sthan batayein jahan baith kar sukoon se baat ho sake.", tag: 'Warm' },
          { text: "Bohot din ho gaye the guftagu hue! Kal shaam ka waqt muqarrar krte h.", tag: 'Polite' }
        ],
        funny: [
          { text: "Aapke sath chai peene ka mauka hum kaise gawa sakte h! 😂 Kahiye kab hazir hona h?", tag: 'Witty' },
          { text: "Nawabon ke shehar me itni pyari dawat ko inkaar kon karega! 😜 Time bataiye.", tag: 'Humorous' }
        ],
        professional: [
          { text: "Haan, kal dopahar me samay upalabdha h. Kripya suvidhajanak samay nishchit karein.", tag: 'Respectful' }
        ]
      },
      doing: {
        flirty: [
          { text: "Bas aaram farma rahe the aur aapki yaad aa gayi! 😉 Kahiye kya chal rha h?", tag: 'Charming' }
        ],
        friendly: [
          { text: "Bas thoda aaram kr rahe the. Achha hua aapka paighaam aa gaya, aap suniye?", tag: 'Warm' }
        ]
      },
      where: {
        friendly: [
          { text: "Raste me hi h, bas thodi der me aapke samne hazir hote h!", tag: 'On the way' }
        ]
      },
      thanks: {
        friendly: [
          { text: "Aapka bohot bohot shukriya! Aapke shabdon se dil khush ho gaya 😊", tag: 'Warm' }
        ]
      },
      compliment: {
        flirty: [
          { text: "Aapki is nawaazish ke liye shukriya! Aapke shabdon ne din roshan kar diya. 🪷", tag: 'Heartfelt' }
        ]
      },
      late: {
        friendly: [
          { text: "Maaf kijiye, raste me thoda vilamb ho gaya! Bas 10-15 minute me hazir hote h.", tag: 'Polite update' }
        ]
      },
      cancel: {
        friendly: [
          { text: "Maaf kijiyega, achanak zaroori kaam aa pada isliye aaj upasthit na ho sakenge! Nayi tareekh par milte h.", tag: 'Respectful' }
        ]
      }
    }
  },
  kolkata: {
    name: 'Kolkata',
    emoji: '🎨',
    flavorDesc: 'Sweet, cultured, artistic adda & coffee warmth',
    badge: '🎨 Kolkata Vibe',
    scenarios: {
      meet: {
        flirty: [
          { text: "Aapke sath ek pyari si coffee adda? Main bilkul mana nhi kr sakta! Kab chalna h btao? ☕✨", tag: 'Sweet & Poetic' },
          { text: "Done deal! Ek cozy cafe me baith kar aapse dher saari baatein krni h. ✨", tag: 'Charming' },
          { text: "Aapke sath toh anytime! Bas btao kidhar aana h, evening planned! 😉", tag: 'Warm' }
        ],
        friendly: [
          { text: "Shandaar idea! Ek mast adda jamate h kal shaam ko coffee ke sath. Time btao! ☕", tag: 'Lively' },
          { text: "Done! Bhot din ho gaye the sukoon se baat kiye hue. Location share kr dena.", tag: 'Direct' }
        ],
        funny: [
          { text: "Coffee aur achhi adda mil rahi ho toh koi aur kya maange! 😂 Time btao kal ka!", tag: 'Humorous' }
        ]
      },
      doing: {
        flirty: [
          { text: "Bas music sunte hue aapke baare me hi soch rha tha... 😉 Aap btao kya chal rha h?", tag: 'Charming' }
        ],
        friendly: [
          { text: "Bas chill kr rha tha! Achha hua aapne text kiya, kya chal rha h?", tag: 'Casual' }
        ]
      },
      thanks: {
        friendly: [
          { text: "Khub bhalo! Bohot bohot thank you itne sweet shabdon ke liye 😊", tag: 'Warm' }
        ]
      },
      compliment: {
        flirty: [
          { text: "Itni pyari tareef ke liye shukriya! Poora din roshan ho gaya sach me. ✨", tag: 'Heartfelt' }
        ]
      }
    }
  }
};

/**
 * Smart language detector:
 * Accurately detects whether text is Hinglish (Romanized Hindi), Devanagari Hindi, or Pure English.
 */
export function detectLanguage(text) {
  if (!text || typeof text !== 'string') return 'hi_latn';
  const clean = text.trim();
  if (!clean) return 'hi_latn';

  // 1. Devanagari script detection -> Hindi
  if (/[\u0900-\u097F]/.test(clean)) {
    return 'hi';
  }

  // 2. Hinglish vocabulary markers
  const hinglishMarkers = [
    'kya', 'hai', 'hain', 'ho', 'hote', 'hoti', 'kal', 'aaj', 'parso', 'main', 'mai', 'hum',
    'mujhe', 'mera', 'meri', 'mere', 'tum', 'tumhe', 'tumhara', 'tumhari', 'aap', 'aapko', 'aapka',
    'aapki', 'tha', 'thi', 'the', 'karo', 'karein', 'kare', 'karunga', 'karungi', 'chalte', 'chalo',
    'batao', 'bolna', 'bolo', 'kaise', 'kaisa', 'kaisi', 'bohot', 'bahut', 'nahi', 'nhi', 'kr',
    'rha', 'rhe', 'rhi', 'thoda', 'thodi', 'sahi', 'baat', 'milte', 'milna', 'mile', 'kidhar',
    'kahan', 'kaha', 'suno', 'yr', 'yaar', 'bhai', 'bro', 'mast', 'theek', 'thik', 'accha',
    'achha', 'achhi', 'shukriya', 'dhanyawad', 'kyu', 'kyun', 'bas', 'aao', 'aate', 'jao',
    'jaate', 'gaya', 'gayi', 'gaye', 'paunga', 'paungi', 'paenge', 'khoobsurat', 'sundar', 'der',
    'jaldi', 'dekh', 'dekho', 'bhejo', 'aaya', 'aayi', 'bheja', 'raha', 'rahe', 'rahi', 'unka',
    'inka', 'unhe', 'sab', 'kuch', 'chal', 'kabhi', 'ab', 'abhi', 'sirf', 'zaroor', 'zaroorat',
    'waqt', 'samay', 'kaam', 'phas', 'phasa', 'aaunga', 'aunga', 'aaungi', 'lag', 'rahe', 'raha'
  ];

  const words = clean.toLowerCase().split(/[^a-zA-Z0-9]+/);
  let hinglishCount = 0;
  for (const w of words) {
    if (hinglishMarkers.includes(w)) {
      hinglishCount++;
    }
  }

  // If at least one distinct Hinglish word is found, prioritize Hinglish!
  if (hinglishCount >= 1) {
    return 'hi_latn';
  }

  // Default to English if input appears purely English
  return 'en';
}

/**
 * Curated Smart Replies Catalog for Hinglish, English, and Hindi.
 */
const SMART_REPLY_CATALOG = {
  // 1. Coffee / Meet / Kal free ho
  meet: {
    patterns: ['milte', 'meet', 'coffee', 'kal free', 'chalte', 'bahar', 'kab milna', 'dinner', 'lunch', 'chai'],
    hi_latn: {
      flirty: [
        { text: "Main toh wait hi kar raha tha ki aap pucho! Bilkul ready hu. Coffee ya dinner? ☕😉", tag: 'Charming' },
        { text: "Done deal! Apni favorite jagah choose karo aur time bata do. ✨", tag: 'Confident' },
        { text: "Aapke saath toh anytime! Bas batao kahan aana hai. 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "Bilkul chalte hain! Time aur jagah batao kahan milna hai? ☕", tag: 'Enthusiastic' },
        { text: "Done! Kal shaam ko milte hain. Location share kar do.", tag: 'Direct' },
        { text: "Super down! Bohot din ho gaye the mile hue, let's catch up.", tag: 'Warm' }
      ],
      professional: [
        { text: "Haan, kal afternoon me main available hu. Kya 3:00 PM theek rahega?", tag: 'Clear & Crisp' },
        { text: "Bilkul, meeting fix karte hain. Kripya samay aur sthan confirm karein.", tag: 'Formal' },
        { text: "Zaroor, kal 4 baje milte hain. Calendar invite bhej dijiye.", tag: 'Organized' }
      ],
      funny: [
        { text: "Sirf tabhi chalunga agar achhi coffee aur snacks honge! Just kidding, see you there! 🍕", tag: 'Humorous' },
        { text: "Free coffee? Main kabhi mana kar hi nahi sakta! 😂 Time batao.", tag: 'Witty' },
        { text: "Done deal! Bill kaun pay kar raha hai waise? 😜", tag: 'Teasing' }
      ]
    },
    en: {
      flirty: [
        { text: "I was hoping you'd ask! I'm definitely in. Coffee or dinner? ☕😉", tag: 'Charming' },
        { text: "Sounds like a plan. Pick your favorite spot and let me know the time! ✨", tag: 'Confident' },
        { text: "Anytime with you! Just name the time and place. 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "I'd love to! What time and place were you thinking? ☕", tag: 'Enthusiastic' },
        { text: "Count me in! Really looking forward to catching up.", tag: 'Warm' },
        { text: "Sounds awesome, let's do it! Drop me the location and time.", tag: 'Direct' }
      ],
      professional: [
        { text: "Yes, I have availability tomorrow afternoon. Would 3:00 PM suit your calendar?", tag: 'Clear & Crisp' },
        { text: "Certainly. Let us schedule a meeting. Please confirm the venue and time.", tag: 'Formal' },
        { text: "I would be glad to connect. Please feel free to send a calendar invite.", tag: 'Organized' }
      ],
      funny: [
        { text: "Only if there's good food involved! Just kidding, see you there! 🍕", tag: 'Humorous' },
        { text: "Did someone say coffee? You don't have to ask twice! 😂", tag: 'Witty' },
        { text: "Deal! As long as we agree on who's treating. 😜", tag: 'Teasing' }
      ]
    },
    hi: {
      flirty: [
        { text: "मुझे तो इंतज़ार ही था कि आप पूछें! मैं बिल्कुल तैयार हूँ। कॉफ़ी या डिनर? ☕😉", tag: 'Charming' },
        { text: "पक्की बात! अपनी पसंदीदा जगह चुनिए और समय बताइए। ✨", tag: 'Confident' },
        { text: "आपके साथ तो कभी भी! बस बताइए कहाँ आना है। 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "मुझे बहुत ख़ुशी होगी! आपने मिलने का क्या समय और स्थान सोचा है? ☕", tag: 'Enthusiastic' },
        { text: "बिल्कुल! कल शाम मिलते हैं, जगह का नाम भेज दीजिए।", tag: 'Direct' },
        { text: "बहुत बढ़िया विचार है! मिले हुए काफी समय हो गया, ज़रूर मिलते हैं।", tag: 'Warm' }
      ],
      professional: [
        { text: "हाँ, कल दोपहर में मेरा समय उपलब्ध है। क्या 3:00 बजे का समय आपके लिए उचित रहेगा?", tag: 'Clear & Crisp' },
        { text: "अवश्य, हम कल मिल सकते हैं। कृपया समय और स्थान की पुष्टि करें।", tag: 'Formal' },
        { text: "निश्चित रूप से। कृपया अपनी सुविधानुसार समय साझा करें।", tag: 'Organized' }
      ],
      funny: [
        { text: "केवल तभी जब बढ़िया कॉफ़ी और खाना मिलेगा! मज़ाक कर रहा हूँ, वहाँ मिलते हैं! 🍕", tag: 'Humorous' },
        { text: "मुफ़्त कॉफ़ी? मैं कभी ना नहीं कहता! 😂 समय बताइए।", tag: 'Witty' },
        { text: "मंजूर है! वैसे बिल कौन दे रहा है? 😜", tag: 'Teasing' }
      ]
    }
  },

  // 2. What are you doing / kya kar rahe ho
  doing: {
    patterns: ['kya kar rahe', 'what are you doing', 'kya kr rhe', 'kya chal raha', 'what you doing', 'doing now'],
    hi_latn: {
      flirty: [
        { text: "Bas aapke bare me hi soch raha tha, obviously. 😉 Aap batao kya chal raha hai?", tag: 'Charming' },
        { text: "Aisa kuch nahi jo aapke ek message se disturb na ho sake! ✨ Kya plan hai?", tag: 'Intriguing' },
        { text: "Aapke text ka intezaar! Aur batao aaj ka din kaisa raha? 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "Hey! Bas thode kaam nipta raha tha. Aapka din kaisa ja raha hai? 😊", tag: 'Warm' },
        { text: "Bas chill kar raha tha! Aap sunao, kya naya chal raha hai?", tag: 'Casual' },
        { text: "Abhi just free hua! Sahi time pe message kiya, kya kar rahe ho?", tag: 'Engaging' }
      ],
      professional: [
        { text: "Hello! Aaj ke priority deliverables complete kar raha hu. Main aapki kaise madad kar sakta hu?", tag: 'Clear & Crisp' },
        { text: "Filhal ek project par kaam chal raha hai. Kripya batayein kya update hai.", tag: 'Focused' },
        { text: "Main desk par hu. Agar kisi cheez me assist karna ho toh batayein.", tag: 'Helpful' }
      ],
      funny: [
        { text: "Bohot busy dikhne ki acting kar raha hu! 😂 Aap batao kya scene hai?", tag: 'Humorous' },
        { text: "Duniya bachane ki planning kar raha tha! 😜 Aap sunao kya chal raha hai?", tag: 'Witty' },
        { text: "Phone scroll karke bore ho raha tha, achha hua aapne text kar diya! 😂", tag: 'Relatable' }
      ]
    },
    en: {
      flirty: [
        { text: "Just thinking about you, obviously. 😉 What are you up to?", tag: 'Charming' },
        { text: "Nothing that couldn't be interrupted by you. What's on your mind? ✨", tag: 'Intriguing' },
        { text: "Waiting for your text! How has your day been going? 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "Hey! Just wrapping up a few things. How's your day going? 😊", tag: 'Warm' },
        { text: "Just chilling! What about you, what's new?", tag: 'Casual' },
        { text: "Just got free! Perfect timing, what are you doing?", tag: 'Engaging' }
      ],
      professional: [
        { text: "Hello! Working on today's priority deliverables. How can I assist you?", tag: 'Clear & Crisp' },
        { text: "Currently reviewing upcoming milestones. Please let me know the update.", tag: 'Focused' },
        { text: "At my desk and available. Please let me know how I may help.", tag: 'Helpful' }
      ],
      funny: [
        { text: "Pretending to be extremely busy! What's up with you? 😂", tag: 'Humorous' },
        { text: "Plotting world domination as usual. What about you? 😜", tag: 'Witty' },
        { text: "Staring at my screen until your text rescued me! 😂 What's up?", tag: 'Relatable' }
      ]
    },
    hi: {
      flirty: [
        { text: "बस आपके बारे में ही सोच रहा था, ज़ाहिर है। 😉 आप बताइए क्या कर रहे हैं?", tag: 'Charming' },
        { text: "ऐसा कुछ नहीं जो आपके एक मैसेज से रुक न सके! ✨ क्या योजना है?", tag: 'Intriguing' },
        { text: "बस आपके मैसेज का इंतज़ार था! और बताइए आपका दिन कैसा बीता? 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "नमस्ते! बस कुछ ज़रूरी काम निपटा रहा था। आपका दिन कैसा बीत रहा है? 😊", tag: 'Warm' },
        { text: "बस आराम कर रहा था! आप सुनाइए, क्या नया चल रहा है?", tag: 'Casual' },
        { text: "अभी-अभी खाली हुआ हूँ! बिल्कुल सही समय पर याद किया, क्या हाल-चाल?", tag: 'Engaging' }
      ],
      professional: [
        { text: "नमस्कार! आज के मुख्य कार्यों को पूरा कर रहा हूँ। मैं आपकी क्या सहायता कर सकता हूँ?", tag: 'Clear & Crisp' },
        { text: "वर्तमान में एक प्रोजेक्ट पर कार्य चल रहा है। कृपया बताएं क्या अपडेट है।", tag: 'Focused' },
        { text: "मैं डेस्क पर उपलब्ध हूँ। कृपया बताएं मैं किस प्रकार सहयोग कर सकता हूँ।", tag: 'Helpful' }
      ],
      funny: [
        { text: "बहुत व्यस्त दिखने का नाटक कर रहा हूँ! 😂 आप बताइए क्या हाल-चाल है?", tag: 'Humorous' },
        { text: "दुनिया जीतने की योजना बना रहा था! 😜 आप सुनाइए क्या नया है?", tag: 'Witty' },
        { text: "स्क्रीन देखकर बोर हो रहा था, अच्छा हुआ आपने याद कर लिया! 😂", tag: 'Relatable' }
      ]
    }
  },

  // 3. Where are you / Kahan ho
  where: {
    patterns: ['kaha ho', 'kahan ho', 'kidhar ho', 'where are you', 'kaha pe ho'],
    hi_latn: {
      flirty: [
        { text: "Yahi hu, aapke text ka wait kar raha tha! 😉 Kahan ho aap?", tag: 'Playful' },
        { text: "Kash wahan hota jahan aap ho. Kahan bula rahe ho? ✨", tag: 'Charming' },
        { text: "Aapke dil ke paas! 😉 Batao kahan aana hai?", tag: 'Flirty' }
      ],
      friendly: [
        { text: "Bas pahunch raha hu! Thoda traffic me phasa tha, 5-10 min me milte hain.", tag: 'Quick Update' },
        { text: "Ghar par hu! Batao kya plan ban raha hai?", tag: 'Direct' },
        { text: "Raste me hu! Bas 2 minute me location par.", tag: 'On the way' }
      ],
      professional: [
        { text: "Main filhal desk par hu. Kripya batayein main aapki kya sahayata kar sakta hu.", tag: 'Formal' },
        { text: "Office me hu. Agar call karni ho toh batayein.", tag: 'Work' },
        { text: "Main transit me hu aur thodi der me login karunga.", tag: 'Informative' }
      ],
      funny: [
        { text: "Apni hi duniya me khoya hua hu! 😂 Kahan aana hai batao?", tag: 'Humorous' },
        { text: "GPS ke hisaab se toh sahi jagah hu, baaki bhagwan bharose! 😜", tag: 'Witty' },
        { text: "Yahin aas paas bhatak raha hu, red carpet bicha rakha hai kya? 😂", tag: 'Teasing' }
      ]
    },
    en: {
      flirty: [
        { text: "Right here, waiting for you to text me! 😉 Where are you?", tag: 'Playful' },
        { text: "Wishing I was wherever you are. Where are you taking me? ✨", tag: 'Charming' },
        { text: "Close to your thoughts! 😉 Where do you want to meet?", tag: 'Flirty' }
      ],
      friendly: [
        { text: "Almost there! Just caught in a bit of traffic, see you in 10 minutes.", tag: 'Quick Update' },
        { text: "At home! What's up, planning something fun?", tag: 'Direct' },
        { text: "On my way right now! Just a couple minutes away.", tag: 'On the way' }
      ],
      professional: [
        { text: "I am currently at my desk. Please let me know how I may assist you.", tag: 'Formal' },
        { text: "At the office. Please let me know if a brief call is needed.", tag: 'Work' },
        { text: "Currently in transit and will be back at my workstation shortly.", tag: 'Informative' }
      ],
      funny: [
        { text: "Lost in my own thoughts as usual! 😂 Where should I be?", tag: 'Humorous' },
        { text: "According to Google Maps, I exist. Where are you hiding? 😜", tag: 'Witty' },
        { text: "Wandering nearby! Did you lay out the red carpet yet? 😂", tag: 'Teasing' }
      ]
    },
    hi: {
      flirty: [
        { text: "यहीं हूँ, आपके मैसेज का इंतज़ार कर रहा था! 😉 आप कहाँ हैं?", tag: 'Playful' },
        { text: "काश वहीं होता जहाँ आप हैं। कहाँ बुला रहे हैं? ✨", tag: 'Charming' },
        { text: "आपके ख़्यालों के पास! 😉 बताइए कहाँ पहुँचना है?", tag: 'Flirty' }
      ],
      friendly: [
        { text: "बस पहुँचने ही वाला हूँ! थोड़े ट्रैफ़िक में फँस गया था, 10 मिनट में मिलते हैं।", tag: 'Quick Update' },
        { text: "घर पर ही हूँ! बताइए क्या योजना बन रही है?", tag: 'Direct' },
        { text: "रास्ते में हूँ! बस दो मिनट में पहुँच रहा हूँ।", tag: 'On the way' }
      ],
      professional: [
        { text: "मैं इस समय डेस्क पर उपलब्ध हूँ। कृपया बताएं मैं आपकी क्या सहायता कर सकता हूँ।", tag: 'Formal' },
        { text: "कार्यालय में हूँ। यदि बात करनी हो तो कृपया बताएं।", tag: 'Work' },
        { text: "मैं रास्ते में हूँ और शीघ्र ही कार्यस्थल पर उपस्थित हो जाऊँगा।", tag: 'Informative' }
      ],
      funny: [
        { text: "अपनी ही सोच में खोया हुआ था! 😂 कहाँ पहुँचना है बताइए?", tag: 'Humorous' },
        { text: "नक्शे के हिसाब से तो सही जगह हूँ, बाकी भगवान भरोसे! 😜", tag: 'Witty' },
        { text: "यहीं आस-पास ही हूँ, रेड कारपेट बिछाया है या नहीं? 😂", tag: 'Teasing' }
      ]
    }
  },

  // 4. Thanks / Shukriya / Dhanyawad
  thanks: {
    patterns: ['thank', 'shukriya', 'dhanyawad', 'thanks', 'thx', 'ty'],
    hi_latn: {
      flirty: [
        { text: "Most welcome! Par ab aapke upar ek coffee udhaar hai. ☕😉", tag: 'Playful' },
        { text: "Aapke liye toh kuch bhi! Meri help pasand aayi toh smile bhej do. ✨", tag: 'Charming' },
        { text: "Aapka hero banna mera kaam hai! Ab mera reward kya hai? 😉", tag: 'Flirty' }
      ],
      friendly: [
        { text: "Are koi baat nahi yaar! Hamesha aapki help ke liye ready hu. 😊", tag: 'Warm' },
        { text: "Kabhi bhi! Khushi hui ki kaam aa gaya.", tag: 'Chill' },
        { text: "No worries at all! Aage bhi koi zaroorat ho toh batana.", tag: 'Supportive' }
      ],
      professional: [
        { text: "Aapka swagat hai. Agar aur koi sahayata chahiye toh zaroor batayein.", tag: 'Courteous' },
        { text: "Madad karke khushi hui. Aage ke steps ke liye update rakhein.", tag: 'Professional' },
        { text: "Aapka aabhar. Kisi bhi anya prashn ke liye sampark karein.", tag: 'Formal' }
      ],
      funny: [
        { text: "Shukriya ki koi zaroorat nahi, bas ek cup cutting chai pila dena! 😂", tag: 'Humorous' },
        { text: "Main toh cash aur pizza bhi accept karta hu waise! 😜", tag: 'Witty' },
        { text: "Are mention not! Mera naam hi hai kaam aana. 😂", tag: 'Easygoing' }
      ]
    },
    en: {
      flirty: [
        { text: "You're very welcome! Now you owe me a coffee though. ☕😉", tag: 'Playful' },
        { text: "Anything for you! If you loved my help, send over that smile. ✨", tag: 'Charming' },
        { text: "Glad to be your hero today. What's my reward? 😉", tag: 'Flirty' }
      ],
      friendly: [
        { text: "Anytime! Really glad I could help you out. 😊", tag: 'Warm' },
        { text: "Don't mention it at all, truly happy to help!", tag: 'Chill' },
        { text: "No worries at all! Always got your back whenever you need.", tag: 'Supportive' }
      ],
      professional: [
        { text: "You are most welcome. Please let me know if you need any further assistance.", tag: 'Courteous' },
        { text: "Glad to be of assistance. Looking forward to our next steps.", tag: 'Professional' },
        { text: "My pleasure. Do not hesitate to reach out if anything else arises.", tag: 'Formal' }
      ],
      funny: [
        { text: "Don't mention it! My consulting fee is just one cup of chai. 😂", tag: 'Humorous' },
        { text: "You're welcome! I also accept cash, pizza, and endless compliments. 😜", tag: 'Witty' },
        { text: "No problem at all! Just adding this to my good karma scoreboard. 😂", tag: 'Easygoing' }
      ]
    },
    hi: {
      flirty: [
        { text: "आपका बहुत-बहुत स्वागत है! लेकिन अब आप पर एक कॉफ़ी उधार है। ☕😉", tag: 'Playful' },
        { text: "आपके लिए तो कुछ भी! सहायता पसंद आई हो तो एक प्यारी मुस्कान भेज दीजिए। ✨", tag: 'Charming' },
        { text: "आपकी मदद करके ख़ुशी हुई! अब मेरा इनाम क्या है? 😉", tag: 'Flirty' }
      ],
      friendly: [
        { text: "अरे कोई बात नहीं! मुझे बहुत ख़ुशी हुई कि मैं आपकी मदद कर सका। 😊", tag: 'Warm' },
        { text: "कभी भी! हमेशा आपकी सहायता के लिए तैयार हूँ।", tag: 'Chill' },
        { text: "बिल्कुल चिंता मत कीजिए! आगे भी किसी चीज़ की ज़रूरत हो तो बताइएगा।", tag: 'Supportive' }
      ],
      professional: [
        { text: "आपका हार्दिक स्वागत है। यदि किसी अन्य सहायता की आवश्यकता हो तो अवश्य बताएं।", tag: 'Courteous' },
        { text: "सहयोग करके प्रसन्नता हुई। आगामी कार्यों के लिए शुभकामनाएँ।", tag: 'Professional' },
        { text: "मेरा सौभाग्य। किसी भी प्रश्न के लिए निसंकोच संपर्क करें।", tag: 'Formal' }
      ],
      funny: [
        { text: "शुक्रिया की कोई बात नहीं, बस एक कप चाय उधार रही! 😂", tag: 'Humorous' },
        { text: "धन्यवाद के साथ-साथ पिज़्ज़ा भी स्वीकार किया जाता है! 😜", tag: 'Witty' },
        { text: "अरे छोड़िए भी! काम आना तो मेरा फर्ज़ था। 😂", tag: 'Easygoing' }
      ]
    }
  },

  // 5. Sorry / Maaf / Galti
  sorry: {
    patterns: ['sorry', 'maaf', 'galti', 'apologize', 'maafi'],
    hi_latn: {
      flirty: [
        { text: "Maaf kar diya... par milkar iska special treat dena padega! 😉", tag: 'Charming' },
        { text: "Itna pyara sorry bola hai toh kaise na maaf karein! ✨", tag: 'Sweet' },
        { text: "Maafi toh mil jayegi, par shart ye hai ki next time dinner aapka! 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "Hey, bilkul tension mat lo! Sab theek hai, koi baat nahi.", tag: 'Reassuring' },
        { text: "Chill yaar, no big deal! Hota rehta hai.", tag: 'Casual' },
        { text: "Are koi nahi, fully understood! Sab chill hai.", tag: 'Warm' }
      ],
      professional: [
        { text: "Suchna dene ke liye dhanyawad. Hum schedule ko aage adjust kar sakte hain.", tag: 'Understanding' },
        { text: "Koi baat nahi, sthiti samajh me aati hai. Hum aage coordinate karenge.", tag: 'Professional' },
        { text: "Dhanyawad. Kripya naye timeline ke saath update karein.", tag: 'Constructive' }
      ],
      funny: [
        { text: "Main toh life-long gussa rehne wala tha, par chalo maaf kiya! 😂", tag: 'Humorous' },
        { text: "Galti ki saza ye hai ki agla pizza aap khilaoge! 😜", tag: 'Witty' },
        { text: "Maaf kiya, par meri memory bohot sharp hai yaad rakhna! 😂", tag: 'Teasing' }
      ]
    },
    en: {
      flirty: [
        { text: "I forgive you... but you definitely have to make it up to me in person! 😉", tag: 'Charming' },
        { text: "How could I ever stay mad at that sweet apology? ✨", tag: 'Sweet' },
        { text: "Forgiven! On one condition: dinner is on you next time. 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "Hey, please don't worry about it at all! It's totally fine.", tag: 'Reassuring' },
        { text: "Chill, no big deal whatsoever! All good here.", tag: 'Casual' },
        { text: "No worries at all, completely understood! Don't stress.", tag: 'Warm' }
      ],
      professional: [
        { text: "Thank you for the update. We can easily adjust the schedule accordingly.", tag: 'Understanding' },
        { text: "No issue at all. Thank you for keeping me informed.", tag: 'Professional' },
        { text: "Understood. Please share the revised timeline at your convenience.", tag: 'Constructive' }
      ],
      funny: [
        { text: "I was about to hold a grudge forever, but I guess you're off the hook! 😂", tag: 'Humorous' },
        { text: "Apology accepted! The penalty is one large pizza on your tab. 😜", tag: 'Witty' },
        { text: "You're forgiven, but my memory is dangerously sharp! 😂", tag: 'Teasing' }
      ]
    },
    hi: {
      flirty: [
        { text: "माफ़ कर दिया... लेकिन मिलकर इसकी बढ़िया ट्रीट देनी होगी! 😉", tag: 'Charming' },
        { text: "इतने प्यारे ढंग से माफ़ी मांगेंगे तो कोई नाराज़ कैसे रह सकता है! ✨", tag: 'Sweet' },
        { text: "माफ़ किया! पर शर्त यह है कि अगली बार डिनर आपकी तरफ से होगा। 😉", tag: 'Playful' }
      ],
      friendly: [
        { text: "अरे, बिल्कुल चिंता मत कीजिए! सब ठीक है, कोई बात नहीं।", tag: 'Reassuring' },
        { text: "कोई बात नहीं, ऐसी बातें होती रहती हैं! सब बढ़िया है।", tag: 'Casual' },
        { text: "परेशान मत होइए, मैं पूरी तरह समझता हूँ। सब ठीक है।", tag: 'Warm' }
      ],
      professional: [
        { text: "समय पर सूचित करने के लिए धन्यवाद। हम कार्यक्रम को आगे बढ़ा सकते हैं।", tag: 'Understanding' },
        { text: "कोई बात नहीं, परिस्थिति समझ में आती है। हम आगे समन्वय कर लेंगे।", tag: 'Professional' },
        { text: "धन्यवाद। कृपया नई समय-सीमा के अनुसार सूचित करें।", tag: 'Constructive' }
      ],
      funny: [
        { text: "मैं तो हमेशा के लिए नाराज़ होने वाला था, पर चलिए छोड़िए माफ़ किया! 😂", tag: 'Humorous' },
        { text: "माफ़ी की सज़ा यह है कि अगला पिज़्ज़ा आप खिलाएँगे! 😜", tag: 'Witty' },
        { text: "माफ़ कर दिया, पर मेरी याददाश्त बहुत तेज़ है ध्यान रखिएगा! 😂", tag: 'Teasing' }
      ]
    }
  },

  // 6. Cute / Sundar / Story / Photo
  compliment: {
    patterns: ['cute', 'sundar', 'khoobsurat', 'nice pic', 'photo', 'story', 'pretty', 'gorgeous', 'looking good'],
    hi_latn: {
      flirty: [
        { text: "Aap jaise khoobsurat insaan se ye sunkar bohot accha laga! 😉", tag: 'Charming' },
        { text: "Aapki nazar me hi jadoo hai jo main accha lag raha hu! ✨", tag: 'Flirtatious' },
        { text: "Aapki tareef ne toh mera poora din bana diya. Thank you so much! 😍", tag: 'Heartfelt' }
      ],
      friendly: [
        { text: "Haha thank you so much! Aapne mera pura din bana diya.", tag: 'Warm' },
        { text: "Thanks a lot! Really appreciate the love.", tag: 'Appreciative' },
        { text: "Aww thank you! Aap bhi bohot ache lag rahe ho aaj.", tag: 'Kind' }
      ],
      professional: [
        { text: "Aapki sarahana ke liye dhanyawad. Truly appreciate it.", tag: 'Polite' },
        { text: "Shukriya! Aapke shabdon se utsah badha.", tag: 'Respectful' },
        { text: "Bohot dhanyawad aapka.", tag: 'Crisp' }
      ],
      funny: [
        { text: "Sara credit achhi lighting aur mummy ke genes ko jata hai! 😂", tag: 'Humorous' },
        { text: "Kahi nazar na lag jaye, nimbu-mirchi bhej do! 😜", tag: 'Witty' },
        { text: "Thank you! Mujhe pata tha aapka taste bohot kamaal ka hai. 😂", tag: 'Confident' }
      ]
    },
    en: {
      flirty: [
        { text: "Coming from someone as gorgeous as you, that means a lot! 😉", tag: 'Charming' },
        { text: "It's all in your eyes, seeing beauty everywhere you look! ✨", tag: 'Flirtatious' },
        { text: "Your compliment just made my heart skip a beat. Thank you! 😍", tag: 'Heartfelt' }
      ],
      friendly: [
        { text: "Haha thank you so much! You just made my entire day.", tag: 'Warm' },
        { text: "Thanks a lot! Really appreciate the love and support.", tag: 'Appreciative' },
        { text: "Aww thank you! You're looking fantastic yourself today.", tag: 'Kind' }
      ],
      professional: [
        { text: "Thank you very much for your kind words. Greatly appreciated.", tag: 'Polite' },
        { text: "Much appreciated. Thank you for your continued support.", tag: 'Respectful' },
        { text: "Thank you kindly for the compliment.", tag: 'Crisp' }
      ],
      funny: [
        { text: "Full credit goes to good lighting and my mom's genes! 😂", tag: 'Humorous' },
        { text: "Quick, ward off the evil eye before my good hair day vanishes! 😜", tag: 'Witty' },
        { text: "Thank you! I always knew you had impeccable taste. 😂", tag: 'Confident' }
      ]
    },
    hi: {
      flirty: [
        { text: "आप जैसे खूबसूरत इंसान से यह सुनकर बहुत अच्छा लगा! 😉", tag: 'Charming' },
        { text: "आपकी नज़रों का ही जादू है जो मैं अच्छा दिख रहा हूँ! ✨", tag: 'Flirtatious' },
        { text: "आपकी तारीफ़ ने तो मेरा पूरा दिन बना दिया। बहुत शुक्रिया! 😍", tag: 'Heartfelt' }
      ],
      friendly: [
        { text: "हाहा बहुत-बहुत धन्यवाद! आपने मेरा पूरा दिन बना दिया।", tag: 'Warm' },
        { text: "बहुत शुक्रिया! आपकी शुभकामनाओं के लिए आभारी हूँ।", tag: 'Appreciative' },
        { text: "धन्यवाद! आप भी आज बेहद शानदार लग रहे हैं।", tag: 'Kind' }
      ],
      professional: [
        { text: "आपकी सराहना के लिए बहुत-बहुत धन्यवाद।", tag: 'Polite' },
        { text: "शुक्रिया! आपके शब्दों से उत्साहवर्धन हुआ।", tag: 'Respectful' },
        { text: "आपकी विनम्रता के लिए हृदय से धन्यवाद।", tag: 'Crisp' }
      ],
      funny: [
        { text: "सारा श्रेय अच्छी रोशनी और माता जी के जीन्स को जाता है! 😂", tag: 'Humorous' },
        { text: "कहीं नज़र न लग जाए, नींबू-मिर्ची भेज दीजिए! 😜", tag: 'Witty' },
        { text: "धन्यवाद! मुझे पता था कि आपकी पसंद बहुत लाजवाब है। 😂", tag: 'Confident' }
      ]
    }
  },

  // 7. Late / Delay
  late: {
    patterns: ['late', 'der ho jayegi', 'traffic', 'jam', 'delay', 'deri'],
    hi_latn: {
      friendly: [
        { text: "Sorry yaar, thoda traffic me phasa hu, lagbhag 15 min late ho jaunga! Super soon milte hain.", tag: 'On the way' },
        { text: "Bohot traffic hai! Bas 10-15 minute me pahunch raha hu, thoda wait karna please.", tag: 'Traffic update' },
        { text: "Raste me hu thoda rush hai! Jaldi se jaldi pahunch raha hu.", tag: 'Quick update' }
      ],
      professional: [
        { text: "Sir/Ma'am, traffic ki wajah se lagbhag 15 minute late ho jaunga. Asuvidha ke liye khed hai.", tag: 'Professional' },
        { text: "Kripya kshama karein, unexpected traffic delay hai. Main 10-15 minute me jud jaunga.", tag: 'Formal' },
        { text: "Main transit me hu aur scheduled time se 10 min past pahuchega. Dhanyawad.", tag: 'Informative' }
      ],
      flirty: [
        { text: "Thoda late ho raha hu, par promise wait worth it hoga! 😉", tag: 'Flirty' },
        { text: "Traffic ne rok rakha hai par mera dhyan bas aapke paas hai! Jaldi milte hain. ✨", tag: 'Charming' },
        { text: "Thoda delay ho gaya, compensation me extra coffee meri taraf se! ☕😉", tag: 'Sweet' }
      ]
    },
    en: {
      friendly: [
        { text: "Hey, running about 15 minutes late due to traffic! So sorry, see you super soon.", tag: 'On the way' },
        { text: "Stuck in a bit of traffic! Should be there in 10-15 minutes, hold tight.", tag: 'Traffic update' },
        { text: "On my way right now, slight traffic rush! Hurrying over as fast as I can.", tag: 'Quick update' }
      ],
      professional: [
        { text: "Good morning/afternoon. Due to heavy traffic, I will be approximately 15 minutes late. Sincere apologies for the inconvenience.", tag: 'Professional' },
        { text: "Please excuse the slight delay due to unexpected transit traffic. I shall join shortly.", tag: 'Formal' },
        { text: "I am en route and anticipate arriving 10-15 minutes past schedule. Thank you for your patience.", tag: 'Informative' }
      ],
      flirty: [
        { text: "Running a few minutes behind, but I promise I'm worth the wait! 😉", tag: 'Flirty' },
        { text: "Traffic tried to slow me down, but I'm rushing to see you! Almost there. ✨", tag: 'Charming' },
        { text: "A tiny bit delayed, but extra coffee is on me to make up for it! ☕😉", tag: 'Sweet' }
      ]
    },
    hi: {
      friendly: [
        { text: "माफ़ कीजिएगा, ट्रैफ़िक की वजह से लगभग 15 मिनट देर हो जाएगी! जल्द ही पहुँचता हूँ।", tag: 'On the way' },
        { text: "काफी ट्रैफ़िक है! बस 10-15 मिनट में पहुँच रहा हूँ, कृपया थोड़ा इंतज़ार करें।", tag: 'Traffic update' },
        { text: "रास्ते में हूँ, थोड़ा जाम है! जितनी जल्दी हो सके पहुँच रहा हूँ।", tag: 'Quick update' }
      ],
      professional: [
        { text: "नमस्ते सर/मैडम, भारी ट्रैफ़िक के कारण लगभग 15 मिनट का विलंब होगा। असुविधा के लिए खेद है।", tag: 'Professional' },
        { text: "अचानक ट्रैफ़िक जाम की वजह से देरी के लिए क्षमा चाहता हूँ। मैं शीघ्र ही उपस्थित होता हूँ।", tag: 'Formal' },
        { text: "मैं रास्ते में हूँ और नियत समय से 10-15 मिनट देर से पहुँच पाऊँगा। धन्यवाद।", tag: 'Informative' }
      ],
      flirty: [
        { text: "थोड़ी देरी हो रही है, पर वादा है इंतज़ार का फल मीठा होगा! 😉", tag: 'Flirty' },
        { text: "ट्रैफ़िक ने रोक रखा है पर मेरा ध्यान बस आप पर है! जल्द मिलते हैं। ✨", tag: 'Charming' },
        { text: "थोड़ा विलंब हो गया, इसकी भरपाई के लिए स्पेशल कॉफ़ी मेरी तरफ से! ☕😉", tag: 'Sweet' }
      ]
    }
  },

  // 8. Cannot come / Urgent work / Cancel
  cancel: {
    patterns: ['nahi aa paunga', 'nahi aa sakta', 'nahi aa paungi', 'urgent kaam', 'cancel', 'cant make it', 'cannot come'],
    hi_latn: {
      friendly: [
        { text: "Sorry yaar, aaj aana mushkil hoga thoda urgent kaam aa gaya hai. Next time pakka milte hain!", tag: 'Raincheck' },
        { text: "Bohot man tha milne ka par sudden kaam aa gaya! Please bura mat manna, jaldi milte hain.", tag: 'Apologetic' },
        { text: "Hey, aaj thoda fas gaya hu! Agle weekend pakka milte hain, sorted?", tag: 'Casual' }
      ],
      professional: [
        { text: "Achanak aaye anapekshit kaaryavash main aaj upasthit nahi ho paunga. Asuvidha ke liye khed hai.", tag: 'Formal' },
        { text: "Kripya kshama karein, anivarya karanवश mujhe aaj reschedule karna hoga.", tag: 'Respectful' },
        { text: "Aapke sahyog aur samajhdari ke liye dhanyawad. Nayi tareekh par baat karte hain.", tag: 'Polite' }
      ],
      flirty: [
        { text: "Aaj aapse mil nahi paya iska bohot dukh hai! Agli baar double compensate karunga. 😉", tag: 'Sweet' },
        { text: "Sudden urgent kaam aa gaya, aapse milna miss karunga! Next date meri taraf se. ✨", tag: 'Charming' }
      ]
    },
    en: {
      friendly: [
        { text: "Hey, super sorry but I won't be able to make it today due to some urgent personal work! Let's catch up soon.", tag: 'Raincheck' },
        { text: "I was really looking forward to it, but got tied up with something urgent! Raincheck for sure.", tag: 'Apologetic' },
        { text: "Caught in some sudden stuff today! Can we reschedule for this weekend?", tag: 'Casual' }
      ],
      professional: [
        { text: "Please accept my apologies as I will be unable to attend today due to urgent unforeseen commitments. Thank you for your understanding.", tag: 'Formal' },
        { text: "I sincerely apologize, but due to an unexpected conflict, I will need to reschedule our meeting.", tag: 'Respectful' },
        { text: "Thank you for your understanding and flexibility. I shall follow up with alternative dates.", tag: 'Polite' }
      ],
      flirty: [
        { text: "Heartbroken that I can't see you today due to sudden work! You're definitely making me treat you next time. 😉", tag: 'Sweet' },
        { text: "Urgent work got in the way of my favorite plans. Making it up to you very soon! ✨", tag: 'Charming' }
      ]
    },
    hi: {
      friendly: [
        { text: "माफ़ कीजिएगा, अचानक एक ज़रूरी काम आ जाने के कारण मैं आज नहीं आ पाऊँगा। जल्द ही मिलते हैं!", tag: 'Raincheck' },
        { text: "मिलने का बहुत मन था पर आवश्यक कार्य में फँस गया। कृपया बुरा न मानें, शीघ्र मिलते हैं।", tag: 'Apologetic' },
        { text: "आज थोड़ा काम आ गया! क्या हम इस सप्ताहांत मिल सकते हैं?", tag: 'Casual' }
      ],
      professional: [
        { text: "अचानक आए अपरिहार्य कार्यवश मैं आज उपस्थित नहीं हो सकूँगा। असुविधा के लिए खेद है।", tag: 'Formal' },
        { text: "असुविधा के लिए क्षमा चाहता हूँ, मुझे आज की बैठक को आगे बढ़ाना होगा।", tag: 'Respectful' },
        { text: "आपके सहयोग और समझदारी के लिए धन्यवाद। नई तारीख़ शीघ्र ही तय करते हैं।", tag: 'Polite' }
      ],
      flirty: [
        { text: "आज आपसे न मिल पाने का बहुत अफ़सोस है! अगली बार मिलकर इसकी पूरी भरपाई करूँगा। 😉", tag: 'Sweet' },
        { text: "ज़रूरी काम की वजह से प्लान टल गया, आपको बहुत मिस करूँगा! अगली मुलाक़ात मेरी तरफ से। ✨", tag: 'Charming' }
      ]
    }
  }
};

/**
 * Fallback General Replies for Unmatched text per language
 */
const GENERAL_REPLIES = {
  hi_latn: {
    flirty: [
      { text: "Aapke texts hamesha mere chehre par smile laa dete hain. 😉 Aur batao kya chal raha hai?", tag: 'Charming' },
      { text: "Main abhi bas aapke bare me hi soch raha tha ki aapka notification aa gaya! ✨", tag: 'Intriguing' },
      { text: "Haha aapse baat karke hamesha maza aata hai. Tell me more! 😉", tag: 'Playful' }
    ],
    friendly: [
      { text: "Haha sahi baat hai! Main bilkul agree karta hu.", tag: 'Warm' },
      { text: "Sun kar bohot achha laga! Aur batao aage kya hua?", tag: 'Curious' },
      { text: "Got it! Thanks for sharing that with me.", tag: 'Affirmative' }
    ],
    professional: [
      { text: "Suchna ke liye dhanyawad. Maine ise note kar liya hai aur us anusaar karya karunga.", tag: 'Clear & Crisp' },
      { text: "Samajh gaya. Main iska review karke jaldi detailed feedback bhejta hu.", tag: 'Actionable' },
      { text: "Received with thanks. Aage ke updates ke liye jude rahenge.", tag: 'Courteous' }
    ],
    funny: [
      { text: "Ruko, aap mere dimaag ko read kar rahe ho kya? 😂", tag: 'Witty' },
      { text: "Haha is baat pe mujhe public me hansi aa gayi! 😜", tag: 'Humorous' },
      { text: "Koi is shandaar baat ke liye award do bhai! 😂", tag: 'Teasing' }
    ]
  },
  en: {
    flirty: [
      { text: "You always know how to make me smile with your texts. 😉 What are you up to now?", tag: 'Charming' },
      { text: "I was literally just thinking about you before your message popped up! ✨", tag: 'Intriguing' },
      { text: "Haha I love this conversation with you. Tell me more! 😉", tag: 'Playful' }
    ],
    friendly: [
      { text: "Haha I love that! That totally makes sense.", tag: 'Warm' },
      { text: "That sounds awesome! Tell me more about how it went.", tag: 'Curious' },
      { text: "Got it! Thanks for sharing that with me.", tag: 'Affirmative' }
    ],
    professional: [
      { text: "Thank you for the update. I have noted this and will proceed accordingly.", tag: 'Clear & Crisp' },
      { text: "Understood. Let me review this and share detailed feedback shortly.", tag: 'Actionable' },
      { text: "Acknowledged. Thank you for keeping me aligned.", tag: 'Courteous' }
    ],
    funny: [
      { text: "Wait, are you reading my mind or do you have a spy on me? 😂", tag: 'Witty' },
      { text: "Haha that made me laugh out loud in public! 😜", tag: 'Humorous' },
      { text: "Quick, someone give this person an award for that comment! 😂", tag: 'Teasing' }
    ]
  },
  hi: {
    flirty: [
      { text: "आपके मैसेज हमेशा मेरे चेहरे पर एक प्यारी मुस्कान ले आते हैं। 😉 और बताइए क्या चल रहा है?", tag: 'Charming' },
      { text: "मैं अभी बस आपके बारे में ही सोच रहा था कि आपका मैसेज आ गया! ✨", tag: 'Intriguing' },
      { text: "हाहा आपसे बात करके हमेशा बहुत अच्छा लगता है। और बताइए! 😉", tag: 'Playful' }
    ],
    friendly: [
      { text: "हाहा बहुत बढ़िया बात! मैं पूरी तरह सहमत हूँ।", tag: 'Warm' },
      { text: "सुनकर बहुत अच्छा लगा! और बताइए आगे क्या हुआ?", tag: 'Curious' },
      { text: "समझ गया! यह जानकारी साझा करने के लिए धन्यवाद।", tag: 'Affirmative' }
    ],
    professional: [
      { text: "सूचना के लिए धन्यवाद। मैंने इसे नोट कर लिया है और तदनुसार कार्यवाही करूँगा।", tag: 'Clear & Crisp' },
      { text: "अवगत हुआ। मैं इसकी समीक्षा करके शीघ्र ही विस्तृत प्रतिक्रिया साझा करूँगा।", tag: 'Actionable' },
      { text: "प्राप्ति स्वीकार। आगे के विवरण हेतु संपर्क में बने रहेंगे।", tag: 'Courteous' }
    ],
    funny: [
      { text: "रुकिए, क्या आप मेरा दिमाग पढ़ रहे हैं? 😂", tag: 'Witty' },
      { text: "हाहा इस बात ने तो सचमुच हंसा दिया! 😜", tag: 'Humorous' },
      { text: "इस बेहतरीन बात के लिए तो कोई पुरस्कार मिलना चाहिए! 😂", tag: 'Teasing' }
    ]
  }
};

/**
 * Enhanced incoming message analyzer.
 * Returns 3 contextual smart replies in Hinglish, Pure English, or Hindi.
 * Now fully supports userIntent (optional intent) and conversationHistory (chat thread continuation).
 */
export function analyzeIncomingAndGenerateReplies({
  incomingText = '',
  userIntent = '',
  conversationHistory = [],
  tone = 'flirty',
  platform = 'whatsapp',
  toLang = 'auto',
  fromLang = 'auto',
  regionalVibe = 'all_india',
  textStyle = 'natural_slang'
}) {
  const cleanIncoming = incomingText.trim().toLowerCase();
  const cleanIntent = userIntent.trim().toLowerCase();

  // 1. Language Resolution
  let targetLang = toLang;
  if (!targetLang || targetLang === 'auto') {
    targetLang = detectLanguage((incomingText + ' ' + userIntent).trim());
  }
  if (!['hi_latn', 'en', 'hi'].includes(targetLang)) {
    targetLang = 'hi_latn';
  }

  const regionalMeta = SUPPORTED_REGIONAL_VIBES.find(v => v.id === regionalVibe) || SUPPORTED_REGIONAL_VIBES[0];
  const regionalConfig = REGIONAL_CATALOG[regionalVibe] || null;

  // Helper to finalize reply objects with regional metadata & human text transformer
  const finalizeReplies = (list) => {
    return list.map(r => ({
      ...r,
      text: humanizeToNaturalChat(r.text, targetLang, textStyle),
      targetLang,
      platform,
      regionalVibe,
      regionalLabel: regionalMeta.label,
      regionalEmoji: regionalMeta.emoji,
      regionalBadge: regionalConfig?.badge || '🇮🇳 Natural Vibe',
      textStyle
    }));
  };

  // 2. Contextual Intent Matching (if user provided "Tum kya likhna chahte ho")
  if (cleanIntent.length > 0) {
    const isDecline = /mana|nahi|busy|cancel|decline|cant|cannot|later|baad me|no\b/.test(cleanIntent);
    const isDinner = /dinner|khana|food|pizza|lunch|raat|restaurant|eat/.test(cleanIntent);
    const isTime = /time|baje|pm|am|shaam|late|jaldi|subah|o'clock/.test(cleanIntent);
    const isPlace = /kahan|place|jagah|spot|cafe|location|downtown|cp/.test(cleanIntent);

    if (isDecline) {
      if (regionalVibe === 'kashmir' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Aapse milne ka bhot mann tha sach me, par kal achanak urgent kaam aa gaya! Agle do din me pakka milte h? 😉", tag: 'Gentle Raincheck' },
          { text: "Filhal thoda urgent kaam me phasa hu, please bura mat manna! Jaldi milte h.", tag: 'Polite Raincheck' },
          { text: "Dil toh bilkul keh rha tha ki aapse milein, par kal ka schedule allow nhi kr rha! Agle weekend pakka done ✨", tag: 'Playful Raincheck' }
        ]);
      } else if (regionalVibe === 'delhi' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Aapke sath milne ka bhot mann tha yr, pr kal thoda urgent scene fas gaya! Parso done krein? 😉", tag: 'Delhi Raincheck' },
          { text: "Sorry yr, filhal thoda packed schedule chal rha h! Raincheck for sure.", tag: 'Polite Raincheck' },
          { text: "Dil toh haan bol rha h par Delhi ka schedule allow nhi kr rha! 😂 Agle weekend pakka!", tag: 'Playful Decline' }
        ]);
      } else if (regionalVibe === 'mumbai' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Milna toh tha yaar boss, par kal sudden urgent kaam aa gaya! Agle weekend 100% sorted h 😉", tag: 'Sorted Raincheck' },
          { text: "Sorry yaar, filhal thoda packed chal rha h schedule! Raincheck for sure.", tag: 'Polite' },
          { text: "Dil toh haan bol rha h par schedule allow nhi kr rha boss! 😂 Next time pakka!", tag: 'Playful' }
        ]);
      } else if (regionalVibe === 'punjab' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Bhot mann tha milne da ji, par kal achanak zaroori kamm pe gaya! Next time pakka milte h ji! 😊", tag: 'Warm Raincheck' },
          { text: "Sorry veere, kal thoda busy schedule h! Next weekend done krte h ji.", tag: 'Friendly' },
          { text: "Dil toh poora haan keh rha tha ji, par kal time nahi nikal payega! Agli baar pakka!", tag: 'Playful' }
        ]);
      } else if (targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Aapke saath milne ka bohot mann tha, par kal thoda urgent kaam hai! Parso done karein? 😉", tag: 'Sweet Decline' },
          { text: "Sorry yaar, filhal thoda busy schedule chal raha hai. Raincheck for sure!", tag: 'Polite Raincheck' },
          { text: "Dil toh haan bol raha hai par schedule allow nahi kar raha! 😂 Agle weekend pakka!", tag: 'Playful Decline' }
        ]);
      } else if (targetLang === 'hi') {
        return finalizeReplies([
          { text: "मिलने का बहुत मन था पर कल थोड़ा ज़रूरी काम है! क्या हम परसों पक्का करें? 😉", tag: 'Sweet Decline' },
          { text: "माफ़ कीजिएगा, इस समय थोड़ा व्यस्तता का समय चल रहा है। जल्द ही मिलते हैं!", tag: 'Polite Raincheck' },
          { text: "दिल तो बिल्कुल हाँ कह रहा है पर व्यस्तता की वजह से इस बार मुमकिन नहीं होगा! 😂", tag: 'Playful Decline' }
        ]);
      } else {
        return finalizeReplies([
          { text: "I would truly love to, but I'm tied up with urgent commitments tomorrow! Can we take a raincheck soon? 😉", tag: 'Sweet Decline' },
          { text: "So sorry, but things are pretty swamped on my end right now. Let's catch up soon!", tag: 'Polite Raincheck' },
          { text: "My heart says yes, but my calendar says no! 😂 Let's definitely plan for next week.", tag: 'Playful Decline' }
        ]);
      }
    }

    if (isDinner) {
      if (regionalVibe === 'kashmir' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Coffee chhodte h, kal shaam ko mast dinner pe chalte h! Sukoon se baatein ho payengi ✨", tag: 'Cozy Dinner' },
          { text: "Sounds wonderful! Coffee ki jagah dinner done krein toh aaram se mil payenge ☕🍕", tag: 'Warm & Cozy' },
          { text: "Coffee se kya hoga, seedha dinner karte h! Tasty food and great conversation 😂", tag: 'Fun Foodie' }
        ]);
      } else if (regionalVibe === 'delhi' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Coffee chhod yr, kal mast dinner pe chalte h! Kya bolte ho? 🍕😉", tag: 'Delhi Dinner' },
          { text: "Sounds great yr! Coffee ki jagah dinner kr lein toh sukoon se baatein ho payengi.", tag: 'Warm & Casual' },
          { text: "Coffee me kya rakha h, seedha dinner krte h! Foodies unite 😂", tag: 'Fun Foodie' }
        ]);
      } else if (regionalVibe === 'mumbai' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Coffee me kya rakha h boss, seedha mast dinner krte h! Kya bolte ho? 🍕😉", tag: 'Dinner Plan' },
          { text: "Sounds great! Dinner kr lete h, aaram se baatein bhi ho jayengi.", tag: 'Casual' },
          { text: "Dinner pe chalte h boss! Khana aur gup-shup dono set ho jayega 😂", tag: 'Fun' }
        ]);
      } else if (regionalVibe === 'punjab' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Coffee chaddo ji, kal shandaar dinner pe chalte h! Kya bolte ho ji? 🍕😉", tag: 'Dinner Plan' },
          { text: "Bilkul ji! Dinner pe chalte h, mast khana aur baatein! ✨", tag: 'Warm & Lively' },
          { text: "Coffee chhod kar dinner done krte h ji! Foodies unite 😂", tag: 'Fun' }
        ]);
      } else if (targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Coffee chhod, kal mast dinner pe chalte hain! Kya bolte ho? 🍕😉", tag: 'Dinner Plan' },
          { text: "Sounds great! Coffee ki jagah dinner kar lein toh aaram se baatein ho payengi.", tag: 'Warm & Cozy' },
          { text: "Coffee me kya rakha hai, seedha dinner karte hain! Foodies unite. 😂", tag: 'Fun & Foodie' }
        ]);
      } else if (targetLang === 'hi') {
        return finalizeReplies([
          { text: "कॉफ़ी छोड़िए, कल बढ़िया डिनर पर चलते हैं! क्या विचार है? 🍕😉", tag: 'Dinner Plan' },
          { text: "ज़रूर! कॉफ़ी की जगह डिनर का कार्यक्रम बनाएं ताकि तसल्ली से बातें हो सकें।", tag: 'Warm & Cozy' },
          { text: "कॉफ़ी से क्या होगा, सीधे डिनर करते हैं! बढ़िया खाना और गपशप। 😂", tag: 'Fun & Foodie' }
        ]);
      } else {
        return finalizeReplies([
          { text: "Let's skip coffee and upgrade to dinner! What do you say? 🍕😉", tag: 'Dinner Plan' },
          { text: "Sounds wonderful! How about dinner instead so we have more unhurried time?", tag: 'Warm & Cozy' },
          { text: "Why just coffee when we can grab great food? Dinner it is! 😂", tag: 'Fun & Foodie' }
        ]);
      }
    }

    if (isTime) {
      if (regionalVibe === 'kashmir' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: `Bilkul! Main ${userIntent.trim()} ke waqt free hu... itne pyare mausam me milte h! 😊`, tag: 'Time Pick' },
          { text: `Sounds like a plan! ${userIntent.trim()} done karein phir? 😉`, tag: 'Confident' },
          { text: `Great! ${userIntent.trim()} milte h, location share kr dijiye.`, tag: 'Direct' }
        ]);
      } else if (regionalVibe === 'delhi' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: `Bilkul yr! Main ${userIntent.trim()} ke aas paas free hu, ye time chalega? 😊`, tag: 'Time Set' },
          { text: `Scene set h! ${userIntent.trim()} done krein phir? 😉`, tag: 'Confident' },
          { text: `Great! ${userIntent.trim()} milte h, location bhej dena.`, tag: 'Direct' }
        ]);
      } else if (regionalVibe === 'mumbai' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: `Scene sorted h! ${userIntent.trim()} baje milte h boss. Ye time chalega? 😊`, tag: 'Time Set' },
          { text: `Sounds like a plan! ${userIntent.trim()} done krein boss? 😉`, tag: 'Confident' },
          { text: `Great! ${userIntent.trim()} milte h boss, location share kr dena.`, tag: 'Direct' }
        ]);
      } else if (targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: `Bilkul! Main ${userIntent.trim()} ke aas paas free hu. Ye time chalega? 😊`, tag: 'Time Suggestion' },
          { text: `Sounds like a plan! ${userIntent.trim()} done karein phir? 😉`, tag: 'Confident' },
          { text: `Great! ${userIntent.trim()} milte hain, location confirm kar do.`, tag: 'Direct' }
        ]);
      } else if (targetLang === 'hi') {
        return finalizeReplies([
          { text: `बिल्कुल! मैं ${userIntent.trim()} के समय उपलब्ध हूँ। क्या यह समय उचित रहेगा? 😊`, tag: 'Time Suggestion' },
          { text: `बढ़िया! फिर ${userIntent.trim()} का समय पक्का करते हैं? 😉`, tag: 'Confident' },
          { text: `शानदार! ${userIntent.trim()} मिलते हैं, स्थान सुनिश्चित कर दीजिए।`, tag: 'Direct' }
        ]);
      } else {
        const hasHindiInIntent = /[^\x00-\x7F]|hai|nahi|nhi|kal|shaam|chalo|batao|btao|kya|main|mera|meri|aana|hoga|raha|rha|karna|krna|parso|baje|pakka|theek|thik/i.test(cleanIntent);
        const timeDigits = userIntent.match(/\b(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)\b/i)?.[1];
        const timeStr = timeDigits ? timeDigits : hasHindiInIntent ? 'around that time' : userIntent.trim();

        return finalizeReplies([
          { text: `Sounds perfect! I am available ${timeDigits ? 'around ' + timeDigits : timeStr}. Does that work for you? 😊`, tag: 'Time Suggestion' },
          { text: `Let's lock that in! ${timeDigits ? timeDigits : 'That time'} works smoothly on my end. 😉`, tag: 'Confident' },
          { text: `Great! Let's connect ${timeDigits ? 'around ' + timeDigits : 'then'}. Drop me the venue details.`, tag: 'Direct' }
        ]);
      }
    }

    if (isPlace) {
      if (regionalVibe === 'kashmir' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: `Mujhe ek bohot pyari aur quiet jagah pata h: ${userIntent.trim()}! Wahan chalein? 😉`, tag: 'Cozy Spot' },
          { text: `Aapki favorite jagah chalo, ya ${userIntent.trim()} kaisa rahega? ✨`, tag: 'Charming' },
          { text: `Done deal! ${userIntent.trim()} chalte h, wahan ka vibe bohot sukoon bhara h.`, tag: 'Casual' }
        ]);
      } else if (regionalVibe === 'delhi' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: `CP ya ${userIntent.trim()} me mast vibe h yr! Wahan chalein kya? 😉`, tag: 'Spot Pick' },
          { text: `Aapki favorite spot ya ${userIntent.trim()} kaisa rahega? ✨`, tag: 'Charming' },
          { text: `Done deal! ${userIntent.trim()} chalte h, wahan ka scene mast sorted h.`, tag: 'Casual' }
        ]);
      } else if (regionalVibe === 'mumbai' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: `Done boss! ${userIntent.trim()} chalte h, wahan ka scene mast sorted h.`, tag: 'Spot Pick' },
          { text: `Aapki favorite spot ya ${userIntent.trim()} kaisa rahega? ✨`, tag: 'Charming' },
          { text: `Marine Drive ya ${userIntent.trim()} side chalte h, mast hawa khate h! 😉`, tag: 'Casual' }
        ]);
      } else if (targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: `Mujhe ek bohot acchi jagah pata hai: ${userIntent.trim()}! Wahan chalein? 😉`, tag: 'Venue Pick' },
          { text: `Aapki favorite jagah chalo, ya ${userIntent.trim()} kaisa rahega? ✨`, tag: 'Charming' },
          { text: `Done! ${userIntent.trim()} chalte hain, wahan ka vibe bohot mast hai.`, tag: 'Casual & Fun' }
        ]);
      } else if (targetLang === 'hi') {
        return finalizeReplies([
          { text: `मुझे एक बहुत अच्छी जगह पता है: ${userIntent.trim()}! वहाँ चलें? 😉`, tag: 'Venue Pick' },
          { text: `आपकी पसंदीदा जगह चलें, या ${userIntent.trim()} कैसा रहेगा? ✨`, tag: 'Charming' },
          { text: `तय रहा! ${userIntent.trim()} चलते हैं, वहाँ का माहौल बहुत बढ़िया है।`, tag: 'Casual & Fun' }
        ]);
      } else {
        const hasHindiInIntent = /[^\x00-\x7F]|hai|nahi|nhi|kal|shaam|chalo|batao|btao|kya|main|mera|meri|aana|hoga|raha|rha|karna|krna|jagah|wahan/i.test(cleanIntent);
        const venueStr = hasHindiInIntent ? 'a great cozy spot nearby' : userIntent.trim();

        return finalizeReplies([
          { text: `I know a lovely spot: ${venueStr}! Would you like to head there? 😉`, tag: 'Venue Pick' },
          { text: `Your favorite spot, or how does ${venueStr} sound to you? ✨`, tag: 'Charming' },
          { text: `Done deal! Let's go to ${venueStr}, the vibe there is fantastic.`, tag: 'Casual & Fun' }
        ]);
      }
    }

    // General user custom intent adaptation
    if (targetLang === 'hi_latn') {
      return finalizeReplies([
        { text: `Main yahi kehna chahta tha: ${userIntent.trim()}! Aapka kya kehna hai? 😊`, tag: 'Custom Intent' },
        { text: `Totally agree! ${userIntent.trim()}. Batao aage ka kya plan hai? 😉`, tag: 'Engaging' },
        { text: `Done! ${userIntent.trim()}. Looking forward to it! ✨`, tag: 'Direct' }
      ]);
    } else if (targetLang === 'hi') {
      return finalizeReplies([
        { text: `मैं यही सोच रहा था: ${userIntent.trim()}! आपका क्या विचार है? 😊`, tag: 'Custom Intent' },
        { text: `बिल्कुल सही! ${userIntent.trim()}। आगे क्या योजना है बताइए? 😉`, tag: 'Engaging' },
        { text: `मंजूर है! ${userIntent.trim()}। उत्सुकता से प्रतीक्षा है! ✨`, tag: 'Direct' }
      ]);
    } else {
      const hasHindiInIntent = /[^\x00-\x7F]|hai|nahi|nhi|kal|shaam|chalo|batao|btao|kya|main|mera|meri|aana|hoga|raha|rha|karna|krna|busy|mana/i.test(cleanIntent);
      
      if (hasHindiInIntent) {
        if (tone === 'flirty') {
          return finalizeReplies([
            { text: "I was hoping you'd say that! Let's definitely make this happen. 😉", tag: 'Charming' },
            { text: "You took the words right out of my mouth! Pick your favorite spot and let's go ✨", tag: 'Enthusiastic' },
            { text: "Consider it a date! Looking forward to seeing you. 😜", tag: 'Playful' }
          ]);
        } else if (tone === 'professional') {
          return finalizeReplies([
            { text: "Thank you for the update. That works well on my end, please feel free to send across the meeting details.", tag: 'Polite' },
            { text: "Confirmed. I will take note of this and look forward to connecting.", tag: 'Crisp' },
            { text: "Sounds good. Please let me know if there's anything else required from my side.", tag: 'Formal' }
          ]);
        } else if (tone === 'funny') {
          return finalizeReplies([
            { text: "Only if good food and treats are included! Just kidding, I'm totally in. 😂", tag: 'Witty' },
            { text: "Free plans? There is no way I'm saying no to that 😜", tag: 'Playful' },
            { text: "Done deal! Looking forward to this already.", tag: 'Humorous' }
          ]);
        } else {
          return finalizeReplies([
            { text: "That sounds like a solid plan! I'm completely down for it. 😊", tag: 'Warm' },
            { text: "Sounds great to me! Let me know what works best for your schedule. ✨", tag: 'Enthusiastic' },
            { text: "Confirmed! Really looking forward to catching up.", tag: 'Direct' }
          ]);
        }
      }

      return finalizeReplies([
        { text: `I was actually thinking: ${userIntent.trim()}! How does that sound to you? 😊`, tag: 'Custom Intent' },
        { text: `Sounds like a plan! ${userIntent.trim()}. Let me know what you think! 😉`, tag: 'Engaging' },
        { text: `Confirmed! ${userIntent.trim()}. Looking forward to it! ✨`, tag: 'Direct' }
      ]);
    }
  }

  // 3. Multi-turn Follow-up Context (Conversation History exists)
  if (conversationHistory && conversationHistory.length > 0) {
    const isWhere = /kahan|kidhar|where|place|jagah|spot|venue|location/.test(cleanIncoming);
    const isWhen = /kab|time|samay|when|kitne baje|baje/.test(cleanIncoming);
    const isOkay = /done|theek|chalo|sounds good|cool|sahi|perfect|great|chalega/.test(cleanIncoming);

    if (isWhere) {
      if (regionalVibe === 'kashmir' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Aapki pasand pehle! Ya agar aap kaho toh ek bohot cozy aur scenic cafe pata h mjhe ☕✨", tag: 'Cozy Pick' },
          { text: "Ek rooftop aur ek quiet cafe pata h mjhe, kaisa vibe pasand aayega aapko? 😉", tag: 'Options' },
          { text: "Jahan ki coffee aur vibe dono best ho! Location share kru? ☕", tag: 'Warm Spot' }
        ]);
      } else if (regionalVibe === 'delhi' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "CP ya Hauz Khas me do mast spots pata h yr, ek rooftop aur ek chill cafe. Kahan chalein? 😉", tag: 'Delhi Spots' },
          { text: "Aapki favorite jagah btao yr, ya CP me mast cozy spot pe chalein?", tag: 'Options' },
          { text: "Jahan ka khana aur coffee dono top class ho! 🍕 Location share kru?", tag: 'Foodie Pick' }
        ]);
      } else if (regionalVibe === 'mumbai' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Bandstand ya Marine Drive ke paas ek mast spot pata h boss! Wahan chalein? 😉", tag: 'Mumbai Spots' },
          { text: "Aapki favorite jagah ya ek rooftop cafe pata h, kaisa vibe pasand h?", tag: 'Options' },
          { text: "Jahan ki cutting chai aur snacks best ho boss! 🍕 Location bheju?", tag: 'Sorted Spot' }
        ]);
      } else if (regionalVibe === 'punjab' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Jahan tussi bolo ji! Ya gedi route pe ek badhiya rooftop cafe h, wahan chalte h 😉", tag: 'Warm Pick' },
          { text: "Do bhot shandaar spots pata h ji, ek lively aur ek chill cafe. Kaisa vibe pasand aayega?", tag: 'Options' },
          { text: "Jahan da food aur coffee dono lajawab ho ji! 🍕 Location share kraan?", tag: 'Foodie Pick' }
        ]);
      } else if (targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Aapki favorite jagah batao, ya agar aap chaho toh ek cozy rooftop cafe pata hai mujhe! 😉", tag: 'Charming Spot' },
          { text: "CP ya downtown me do achhe cafes hain, ek rooftop aur ek chill cafe. Kaisa vibe pasand aayega?", tag: 'Options' },
          { text: "Jahan ka khana aur coffee dono best ho! 🍕 Location share karu?", tag: 'Foodie Pick' }
        ]);
      } else if (targetLang === 'hi') {
        return finalizeReplies([
          { text: "आपकी पसंद सर्वोपरि! या अगर आप कहें तो मुझे एक बहुत ख़ूबसूरत रूफटॉप कैफ़े पता है। 😉", tag: 'Charming Spot' },
          { text: "शहर में दो बहुत बढ़िया जगहें हैं, एक रूफटॉप और एक शांत कैफ़े। आपको कौन सा पसंद आएगा?", tag: 'Options' },
          { text: "जहाँ की कॉफ़ी और भोजन दोनों बेहतरीन हों! 🍕 जगह का नाम साझा करूँ?", tag: 'Foodie Pick' }
        ]);
      } else {
        return finalizeReplies([
          { text: "Your pick entirely! Or if you trust my taste, I know a super cozy rooftop cafe. 😉", tag: 'Charming Spot' },
          { text: "I have two great spots in mind—a lively rooftop and a relaxed cafe. What vibe are you feeling?", tag: 'Options' },
          { text: "Wherever the food and coffee are top notch! 🍕 Shall I send you the location?", tag: 'Foodie Pick' }
        ]);
      }
    }

    if (isWhen) {
      if (regionalVibe === 'kashmir' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Shaam ko 7:30 ya 8:00 PM best rahega! Sukoon se baatein ho payengi ❄️✨", tag: 'Evening Pick' },
          { text: "8:00 PM done krte h, tab tak aaram se nikal payenge! Sounds good?", tag: 'Convenient' },
          { text: "Shaam ka koi bhi time chalega mjhe, aap btao kab free ho? 😊", tag: 'Flexible' }
        ]);
      } else if (regionalVibe === 'delhi' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Shaam ko 8:00 PM done krte h yr, tab tak Delhi ka traffic bhi halka ho jayega! 😉", tag: 'Evening Pick' },
          { text: "7:30 ya 8:00 PM best rahega yr, taaki aaram se baatein ho sakein! Sounds good?", tag: 'Convenient' },
          { text: "Shaam ka koi bhi time done kr lo yr, aap btao kab nikal rhe ho?", tag: 'Flexible' }
        ]);
      } else if (regionalVibe === 'mumbai' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "8:00 PM chalte h boss, local aur traffic dono clear ho jayenge! Sorted? 😉", tag: 'Sorted Time' },
          { text: "Shaam 7:30 ya 8:00 PM best h boss, sukoon se baith payenge!", tag: 'Evening' },
          { text: "Mujhe shaam ka koi bhi time chalega boss, aap btao kab free ho?", tag: 'Flexible' }
        ]);
      } else if (regionalVibe === 'punjab' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Shaam 7:30 ya 8:00 baje da time done krte h ji! Balle balle 😉", tag: 'Evening Pick' },
          { text: "8:00 PM milte h ji, tab tak traffic bhi clear ho jayega! Sounds good?", tag: 'Convenient' },
          { text: "Tussi btao ji kitne baje free ho, hum toh ready baithe h! 😊", tag: 'Flexible' }
        ]);
      } else if (targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Shaam ko 7:30 ya 8:00 PM best rahega! Taaki aaram se baatein kar sakein. 😉", tag: 'Evening Pick' },
          { text: "8:00 PM chalte hain, tab tak traffic bhi clear ho jayega! Sounds good?", tag: 'Convenient' },
          { text: "Mujhe shaam ka koi bhi time chalega, aap batao kab free ho?", tag: 'Flexible' }
        ]);
      } else if (targetLang === 'hi') {
        return finalizeReplies([
          { text: "शाम 7:30 या 8:00 बजे का समय सबसे अच्छा रहेगा! ताकि तसल्ली से बातें हो सकें। 😉", tag: 'Evening Pick' },
          { text: "8:00 बजे का समय रखते हैं, तब तक ट्रैफ़िक भी कम हो जाएगा! कैसा रहेगा?", tag: 'Convenient' },
          { text: "मुझे शाम का कोई भी समय अनुकूल रहेगा, आप बताइए कब उपलब्ध हैं?", tag: 'Flexible' }
        ]);
      } else {
        return finalizeReplies([
          { text: "Around 7:30 or 8:00 PM would be perfect—gives us plenty of relaxed time! 😉", tag: 'Evening Pick' },
          { text: "Let's make it 8:00 PM! Traffic should be much lighter by then. Sounds good?", tag: 'Convenient' },
          { text: "Anytime in the evening works smoothly for me. When are you free?", tag: 'Flexible' }
        ]);
      }
    }

    if (isOkay) {
      if (regionalVibe === 'kashmir' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Super excited! Kal milte h phir, apna khayal rakhna ❄️✨", tag: 'Warm & Sweet' },
          { text: "Awesome! Done deal. Time par milte h! ✨", tag: 'Positive' },
          { text: "Done! Call ya text kr lena jab nikalne lago 😊", tag: 'Friendly' }
        ]);
      } else if (regionalVibe === 'delhi' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Super excited yr! Kal milte h phir, time pe pahunch jana bas 😉", tag: 'Delhi Sweet' },
          { text: "Awesome yr! Done deal. Time par milte h! ✨", tag: 'Positive' },
          { text: "Done! Nikal kar call ya text kr dena yr 😊", tag: 'Friendly' }
        ]);
      } else if (regionalVibe === 'mumbai' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Sorted boss! Kal milte h phir, time pe milte h 😉", tag: 'Sorted' },
          { text: "Awesome! Done deal boss. See you right on time! ✨", tag: 'Positive' },
          { text: "Done! Nikal ke text daal dena boss 😊", tag: 'Friendly' }
        ]);
      } else if (regionalVibe === 'punjab' && targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Shandaar! Kal milte h ji phir, apna khayal rakhna tussi! ✨😉", tag: 'Warm & Sweet' },
          { text: "Balle balle! Done deal ji. Time par milte h! ✨", tag: 'Positive' },
          { text: "Done ji! Nikal kar call ya text kr dena tussi 😊", tag: 'Friendly' }
        ]);
      } else if (targetLang === 'hi_latn') {
        return finalizeReplies([
          { text: "Super excited! Kal milte hain phir. Apna khayal rakhna! 😉", tag: 'Warm & Sweet' },
          { text: "Awesome! Done deal. Time par milte hain! ✨", tag: 'Positive' },
          { text: "Done! Call ya text kar lena jab nikalne lago. 😊", tag: 'Friendly' }
        ]);
      } else if (targetLang === 'hi') {
        return finalizeReplies([
          { text: "बहुत उत्सुक हूँ! कल मिलते हैं फिर, अपना ध्यान रखिएगा! 😉", tag: 'Warm & Sweet' },
          { text: "बहुत बढ़िया! योजना पक्की रही। समय पर मिलते हैं! ✨", tag: 'Positive' },
          { text: "तय रहा! जब भी घर से निकलें तब एक बार सूचित कर दीजिएगा। 😊", tag: 'Friendly' }
        ]);
      } else {
        return finalizeReplies([
          { text: "Super excited! Looking forward to seeing you tomorrow. Take care! 😉", tag: 'Warm & Sweet' },
          { text: "Awesome! Done deal. See you right on time! ✨", tag: 'Positive' },
          { text: "Perfect! Just drop a quick text when you're heading out. 😊", tag: 'Friendly' }
        ]);
      }
    }
  }

  // 4. Search for matched catalog scenario
  let matchedScenarioKey = null;
  for (const key of Object.keys(SMART_REPLY_CATALOG)) {
    const scenario = SMART_REPLY_CATALOG[key];
    const isMatched = scenario.patterns.some(pattern => cleanIncoming.includes(pattern));
    if (isMatched) {
      matchedScenarioKey = key;
      break;
    }
  }

  // Check if regional scenario has specialized replies (e.g. Kashmir, Delhi, Punjab, Mumbai, etc.)
  if (matchedScenarioKey && regionalConfig?.scenarios?.[matchedScenarioKey]) {
    const regionalScenario = regionalConfig.scenarios[matchedScenarioKey];
    const regionalToneReplies = regionalScenario[tone] || regionalScenario.friendly || regionalScenario.flirty || [];
    if (regionalToneReplies.length > 0) {
      return finalizeReplies(regionalToneReplies);
    }
  }

  let replies = [];

  if (matchedScenarioKey) {
    const scenario = SMART_REPLY_CATALOG[matchedScenarioKey];
    const langReplies = scenario[targetLang] || scenario.en || scenario.hi_latn;
    if (langReplies) {
      replies = langReplies[tone] || langReplies.friendly || langReplies.flirty || [];
    }
  }

  // Fallback if no specific scenario matched or replies empty
  if (!replies || replies.length === 0) {
    const langGeneral = GENERAL_REPLIES[targetLang] || GENERAL_REPLIES.hi_latn;
    replies = langGeneral[tone] || langGeneral.friendly || langGeneral.flirty || [];
  }

  // Ensure 3 replies are returned and transformed
  return finalizeReplies(replies);
}

/**
 * Standard single message generator (Apna message polish karein / Quick Rewriter)
 * Now fully supports Hinglish, Pure English, and Hindi outputs.
 */
export function generateSuggestions({
  input = '',
  platform = 'whatsapp',
  tone = 'friendly',
  situation = 'greetings',
  alternativeIndex = 0,
  targetLanguage = 'auto',
  regionalVibe = 'all_india',
  textStyle = 'natural_slang'
}) {
  const cleanInput = input.trim().toLowerCase();

  // 1. Resolve Target Language
  let targetLang = targetLanguage;
  if (!targetLang || targetLang === 'auto') {
    targetLang = detectLanguage(input);
  }
  if (!['hi_latn', 'en', 'hi'].includes(targetLang)) {
    targetLang = 'hi_latn';
  }

  let suggestionsList = [];
  let source = 'catalog';

  // Check matched scenario from catalog
  for (const key of Object.keys(SMART_REPLY_CATALOG)) {
    const scenario = SMART_REPLY_CATALOG[key];
    const isMatched = scenario.patterns.some(pattern => cleanInput.includes(pattern));
    if (isMatched) {
      source = 'phrase_match';
      const langData = scenario[targetLang] || scenario.en;
      if (langData) {
        const toneGroup = langData[tone] || langData.friendly || langData.flirty || [];
        toneGroup.forEach(item => {
          if (item && item.text && !suggestionsList.includes(item.text)) {
            suggestionsList.push(item.text);
          }
        });
        // Add other tones as alternatives
        Object.keys(langData).forEach(altTone => {
          (langData[altTone] || []).forEach(item => {
            if (item && item.text && !suggestionsList.includes(item.text)) {
              suggestionsList.push(item.text);
            }
          });
        });
      }
      break;
    }
  }

  // Fallback to phrase matchers or transformArbitraryText
  if (cleanInput.length > 0 && suggestionsList.length === 0) {
    source = 'custom_transform';
    if (targetLang === 'hi_latn') {
      if (cleanInput.includes('sorry') || cleanInput.includes('maaf')) {
        suggestionsList.push(
          "Hey, really sorry about that! Thoda urgent kaam aa gaya tha, hope you understand.",
          "Sorry yaar, galti meri taraf se thi. Main aapse milkar compensate kar dunga! 😉",
          "Asuvidha ke liye maafi chahta hu. Hum jaldi schedule adjust kar lenge."
        );
      } else if (cleanInput.includes('thank') || cleanInput.includes('shukriya')) {
        suggestionsList.push(
          "Thanks a ton! Aapka support bohot matter karta hai. 😊",
          "Bohot bohot shukriya aapki madad ke liye!",
          "Thank you so much! Ab ek coffee udhaar rahi aapke upar. ☕😉"
        );
      } else {
        suggestionsList.push(
          `Hey! Main bas ye share karna chahta tha: "${input.trim()}". Let me know aapka kya view hai!`,
          `Regarding this: "${input.trim()}". Batao kab baat kar sakte hain?`,
          `Quick update: "${input.trim()}". Catch up soon!`
        );
      }
    } else if (targetLang === 'hi') {
      if (cleanInput.includes('sorry') || cleanInput.includes('maaf')) {
        suggestionsList.push(
          "असुविधा के लिए मुझे गहरा खेद है। कृपया मेरी क्षमा स्वीकार करें।",
          "माफ़ कीजिएगा, अचानक एक ज़रूरी काम आ जाने से देरी हो गई।",
          "मेरी तरफ से हुई असुविधा के लिए क्षमाप्रार्थी हूँ। जल्द ही बात करते हैं।"
        );
      } else if (cleanInput.includes('thank') || cleanInput.includes('shukriya')) {
        suggestionsList.push(
          "आपका बहुत-बहुत धन्यवाद! आपके सहयोग के लिए मैं आभारी हूँ। 😊",
          "हृदय से धन्यवाद! आपकी सहायता मेरे लिए बहुत मूल्यवान है।",
          "बहुत शुक्रिया! हमेशा साथ देने के लिए धन्यवाद।"
        );
      } else {
        suggestionsList.push(
          `नमस्ते! मैं इस संदर्भ में अवगत कराना चाहता हूँ: "${input.trim()}". कृपया अपनी राय दें।`,
          `एक संक्षिप्त सूचना: "${input.trim()}". धन्यवाद।`,
          `सादर: "${input.trim()}". आशा है सब कुशल मंगल होगा।`
        );
      }
    } else {
      // English
      const transformed = transformArbitraryText(input, tone, platform);
      if (transformed) suggestionsList.push(transformed);
    }
  }

  // Situation templates fallback
  if (suggestionsList.length === 0) {
    source = 'situation';
    const langGeneral = GENERAL_REPLIES[targetLang] || GENERAL_REPLIES.hi_latn;
    const toneReplies = langGeneral[tone] || langGeneral.friendly || [];
    toneReplies.forEach(r => {
      if (r && r.text) suggestionsList.push(r.text);
    });
  }

  if (suggestionsList.length === 0) {
    suggestionsList = [
      targetLang === 'hi_latn' ? "Hey! Thanks message ke liye. Main thodi der me reply karta hu!" :
      targetLang === 'hi' ? "नमस्ते! संदेश के लिए धन्यवाद। मैं शीघ्र ही उत्तर देता हूँ।" :
      "Hey! Thanks for reaching out. Let me get back to you shortly!"
    ];
  }

  const transformedSuggestions = suggestionsList.map(item => humanizeToNaturalChat(item, targetLang, textStyle));
  const safeIndex = alternativeIndex % transformedSuggestions.length;
  const currentSuggestion = transformedSuggestions[safeIndex];

  return {
    suggestion: currentSuggestion,
    totalAlternatives: transformedSuggestions.length,
    currentIndex: safeIndex,
    allSuggestions: transformedSuggestions,
    source,
    platform,
    tone,
    targetLanguage: targetLang,
    regionalVibe,
    textStyle,
    situation,
    timestamp: new Date().toISOString()
  };
}

/**
 * Future Live AI hook
 */
export async function generateLiveAiSuggestion({ input, tone, platform, apiKey }) {
  throw new Error("Live AI integration is scheduled for future phases.");
}
