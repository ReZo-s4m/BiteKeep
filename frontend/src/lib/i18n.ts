export type AppLanguage = "English" | "Hinglish" | "Telugu";

export const LANGUAGE_OPTIONS: Array<{
  value: AppLanguage;
  short: string;
  nativeLabel: string;
  speechLocale: string;
}> = [
    { value: "English", short: "EN", nativeLabel: "English", speechLocale: "en-IN" },
    { value: "Hinglish", short: "Hinglish", nativeLabel: "Hinglish", speechLocale: "en-IN" },
    { value: "Telugu", short: "తెలుగు", nativeLabel: "తెలుగు (Telugu)", speechLocale: "te-IN" },
  ];

export function getSpeechLocale(lang?: string): string {
  const found = LANGUAGE_OPTIONS.find((l) => l.value === lang);
  return found?.speechLocale ?? "en-IN";
}

export function getLanguageShort(lang?: string): string {
  const found = LANGUAGE_OPTIONS.find((l) => l.value === lang);
  return found?.short ?? "EN";
}

export interface UiTranslations {
  nav: {
    overview: string;
    kitchen: string;
    expiring: string;
    recipes: string;
    shopping: string;
    speak: string;
  };
  hero: {
    line1: string;
    line2: string;
    talkCta: string;
    exploreCta: string;
    inputPlaceholder: string;
  };
  kitchen: {
    title: string;
    subtitle: string;
    markUsed: string;
    edit: string;
    addItem: string;
    voiceAdd: string;
    searchPlaceholder: string;
    allStorage: string;
    allCategories: string;
  };
  shopping: {
    title: string;
    subtitle: string;
    voiceAdd: string;
    restockShortcut: string;
    duplicateAlertTitle: (count: number) => string;
    duplicateAlertDesc: string;
    reviewRestock: string;
    purchasedSection: string;
    emptyList: string;
    addItemPlaceholder: string;
  };
  recipes: {
    title: string;
    subtitle: string;
    startCooking: string;
    aiPicks: string;
    availableBadge: (count: number) => string;
    missingBadge: (count: number) => string;
    rescueBadge: string;
  };
  expiring: {
    title: string;
    subtitle: string;
    rescuePlanTitle: string;
    urgentBadge: string;
    safeBadge: string;
    actionCook: string;
  };
  overview: {
    streakSaved: string;
    rescueHubTitle: string;
    priorityRadar: string;
    recentActivity: string;
    askByteCta: string;
    viewAll: string;
  };
}

const UI_STRINGS: Record<AppLanguage, UiTranslations> = {
  English: {
    nav: { overview: "Overview", kitchen: "My Kitchen", expiring: "Expiring", recipes: "Recipes", shopping: "Shopping", speak: "Speak" },
    hero: { line1: "Your kitchen remembers.", line2: "You just talk.", talkCta: "Talk to your kitchen", exploreCta: "Explore kitchen", inputPlaceholder: "Tell me what you bought (e.g. 1L milk)" },
    kitchen: {
      title: "My Kitchen",
      subtitle: "Live inventory across refrigerator, freezer, and pantry with freshness indicators.",
      markUsed: "Mark as Used",
      edit: "Edit",
      addItem: "Add Item",
      voiceAdd: "Voice Add",
      searchPlaceholder: "Search pantry items, ingredients, leftovers...",
      allStorage: "All Storage",
      allCategories: "All Categories",
    },
    shopping: {
      title: "Shopping List",
      subtitle: "Auto-format grocery restocks for WhatsApp Kirana ordering with 'You already have this' safeguards.",
      voiceAdd: "Voice Add",
      restockShortcut: "Restock via Kirana",
      duplicateAlertTitle: (count) => `${count} item${count > 1 ? "s" : ""} on your list already in kitchen pantry`,
      duplicateAlertDesc: "FreshTrack checked your inventory before ordering to save money.",
      reviewRestock: "Review Restock",
      purchasedSection: "Purchased Items",
      emptyList: "Your shopping list is empty. Speak or type items above.",
      addItemPlaceholder: "Item name (e.g. Rice, Milk)...",
    },
    recipes: {
      title: "AI Recipe Studio",
      subtitle: "Zero-waste recipe recommendations generated dynamically from your exact expiring ingredients.",
      startCooking: "Start Cooking",
      aiPicks: "AI Chef Picks",
      availableBadge: (c) => `${c} in kitchen`,
      missingBadge: (c) => `${c} missing`,
      rescueBadge: "Rescues Expiring Items",
    },
    expiring: {
      title: "Rescue Hub & Expiry Radar",
      subtitle: "Active prevention engine prioritizing items before they spoil.",
      rescuePlanTitle: "Active Food Rescue Plan",
      urgentBadge: "Urgent (≤ 2 days)",
      safeBadge: "Safe Pantry",
      actionCook: "Cook with AI",
    },
    overview: {
      streakSaved: "Saved this month",
      rescueHubTitle: "Active Food-Waste Rescue Plan",
      priorityRadar: "Zero-Waste Priority Radar",
      recentActivity: "Recent Activity",
      askByteCta: "Ask What Can I Cook Today?",
      viewAll: "View All",
    },
  },
  Hinglish: {
    nav: { overview: "Overview", kitchen: "Mera Kitchen", expiring: "Expiring", recipes: "Recipes", shopping: "Shopping", speak: "Bolo" },
    hero: { line1: "Aapka kitchen yaad rakhta hai.", line2: "Bas boliye.", talkCta: "Kitchen se baat karo", exploreCta: "Kitchen dekho", inputPlaceholder: "Batao kya kharida (jaise 1L doodh)" },
    kitchen: {
      title: "Mera Kitchen",
      subtitle: "Fridge, freezer aur pantry ka live saman expiry indicators ke saath.",
      markUsed: "Use Ho Gaya",
      edit: "Badlo",
      addItem: "Item Jodo",
      voiceAdd: "Bolke Add Karo",
      searchPlaceholder: "Pantry ka saman, sabzi ya bacha khana dhoondho...",
      allStorage: "Saari Jagah (All Storage)",
      allCategories: "Saari Categories",
    },
    shopping: {
      title: "Shopping List",
      subtitle: "Kirana WhatsApp order auto-format karein 'Ye pehle se hai' alert ke saath.",
      voiceAdd: "Bolke Add Karo",
      restockShortcut: "Kirana Order Bhejo",
      duplicateAlertTitle: (count) => `${count} item${count > 1 ? "s" : ""} aapke kitchen mein pehle se maujood hai!`,
      duplicateAlertDesc: "FreshTrack ne check kiya taaki aap galti se doosri baar na khareedein.",
      reviewRestock: "Order Check Karo",
      purchasedSection: "Kharida Hua Saman",
      emptyList: "Shopping list khali hai. Upar bolkar ya likhkar add karein.",
      addItemPlaceholder: "Saman ka naam (jaise Chawal, Doodh)...",
    },
    recipes: {
      title: "AI Recipe Studio",
      subtitle: "Kitchen ke expiring saman se banne wali zero-waste recipes.",
      startCooking: "Cooking Shuru Karo",
      aiPicks: "AI Chef Recommendations",
      availableBadge: (c) => `${c} kitchen mein hai`,
      missingBadge: (c) => `${c} khareedna padega`,
      rescueBadge: "Expiring Saman Bachata Hai",
    },
    expiring: {
      title: "Rescue Hub & Expiry Radar",
      subtitle: "Saman kharab hone se pehle bachane wala active system.",
      rescuePlanTitle: "Active Meal Rescue Plan",
      urgentBadge: "Zaroori (≤ 2 din)",
      safeBadge: "Surakshit (Safe)",
      actionCook: "AI ke saath cook karo",
    },
    overview: {
      streakSaved: "Is mahine bachaye",
      rescueHubTitle: "Active Food Rescue Plan",
      priorityRadar: "Pehle Ise Banayein (Priority)",
      recentActivity: "Haal hi ki activity",
      askByteCta: "Poochho: Aaj kya banayein?",
      viewAll: "Sabhi Dekhein",
    },
  },
  Telugu: {
    nav: { overview: "హోమ్", kitchen: "నా కిచెన్", expiring: "గడువు", recipes: "వంటకాలు", shopping: "షాపింగ్", speak: "మాట్లాడండి" },
    hero: { line1: "మీ కిచెన్ అన్నీ గుర్తుంచుకుంటుంది.", line2: "మీరు మాట్లాడితే చాలు.", talkCta: "కిచెన్‌తో మాట్లాడండి", exploreCta: "కిచెన్ చూడండి", inputPlaceholder: "మీరు ఏమి కొన్నారో చెప్పండి (ఉదా. 1L పాలు)" },
    kitchen: {
      title: "నా కిచెన్",
      subtitle: "ఫ్రిజ్, ఫ్రీజర్ మరియు ప్యాంట్రీలో ఉన్న సరుకుల లైవ్ వివరాలు మరియు గడువు అలర్ట్‌లు.",
      markUsed: "వాడినట్లు గుర్తించు",
      edit: "మార్చు",
      addItem: "సరుకు జోడించు",
      voiceAdd: "వాయిస్‌తో జోడించు",
      searchPlaceholder: "సరుకులు, కూరగాయలు లేదా మిగిలిన ఆహారాన్ని వెతకండి...",
      allStorage: "అన్ని నిల్వలు (All Storage)",
      allCategories: "అన్ని రకాలు (Categories)",
    },
    shopping: {
      title: "షాపింగ్ జాబితా",
      subtitle: "వాట్సాప్ కిరాణా ఆర్డర్ల కోసం 'మీ వద్ద ఇప్పటికే ఉంది' హెచ్చరికలతో ఆటోమేటిక్ జాబితా.",
      voiceAdd: "వాయిస్‌తో జోడించు",
      restockShortcut: "కిరాణాకు ఆర్డర్ పంపండి",
      duplicateAlertTitle: (count) => `జాబితాలోని ${count} వస్తువులు మీ కిచెన్‌లో ఇప్పటికే ఉన్నాయి!`,
      duplicateAlertDesc: "అనవసర ఖర్చు తగ్గించేందుకు ఆర్డర్ చేసే ముందే సరిచూసుకోండి.",
      reviewRestock: "ఆర్డర్ పరిశీలించండి",
      purchasedSection: "కొనుగోలు చేసిన వస్తువులు",
      emptyList: "షాపింగ్ జాబితా ఖాళీగా ఉంది. పైన మాట్లాడి లేదా టైప్ చేసి జోడించండి.",
      addItemPlaceholder: "వస్తువు పేరు (ఉదా. బియ్యం, పాలు)...",
    },
    recipes: {
      title: "AI వంటకాల కేంద్రం",
      subtitle: "గడువు ముగిసే పదార్థాలను వృథా కాకుండా చేసే రుచికరమైన వంటకాల సూచనలు.",
      startCooking: "వంట ప్రారంభించండి",
      aiPicks: "AI చెఫ్ సూచనలు",
      availableBadge: (c) => `${c} కిచెన్‌లో ఉంది`,
      missingBadge: (c) => `${c} కొనవలసినవి`,
      rescueBadge: "ఆహార వృథాను అరికట్టే వంటకం",
    },
    expiring: {
      title: "రెస్క్యూ హబ్ & ఎక్స్‌పైరీ రాడార్",
      subtitle: "ఆహారం పాడవక ముందే గుర్తించి వంట చేసే ఇంటెలిజెంట్ వ్యవస్థ.",
      rescuePlanTitle: "యాక్టివ్ ఫుడ్ రెస్క్యూ ప్లాన్",
      urgentBadge: "అత్యవసరం (≤ 2 రోజులు)",
      safeBadge: "సురక్షితం",
      actionCook: "AI తో వండండి",
    },
    overview: {
      streakSaved: "ఈ నెల ఆదా చేసిన మొత్తం",
      rescueHubTitle: "యాక్టివ్ ఫుడ్-వేస్ట్ రెస్క్యూ ప్లాన్",
      priorityRadar: "మొదట వాడవలసిన వస్తువులు",
      recentActivity: "ఇటీవలి చర్యలు",
      askByteCta: "ఈరోజు ఏమి వండాలి అని అడగండి",
      viewAll: "అన్నీ చూడండి",
    },
  },
};

export function getUiTranslations(lang?: string): UiTranslations {
  const key = (lang as AppLanguage) || "English";
  return UI_STRINGS[key] ?? UI_STRINGS.English;
}

// ─── Extensive Culinary Entity Translation Dictionaries ─────────────────────

const ITEM_NAME_MAP: Record<string, { Hinglish: string; Telugu: string }> = {
  // Vegetables
  spinach: { Hinglish: "Palak", Telugu: "పాలకూర" },
  palak: { Hinglish: "Palak", Telugu: "పాలకూర" },
  tomatoes: { Hinglish: "Tamatar", Telugu: "టమోటాలు" },
  tomato: { Hinglish: "Tamatar", Telugu: "టమోటా" },
  onions: { Hinglish: "Pyaaz", Telugu: "ఉల్లిపాయలు" },
  onion: { Hinglish: "Pyaaz", Telugu: "ఉల్లిపాయ" },
  potatoes: { Hinglish: "Aloo", Telugu: "బంగాళాదుంపలు" },
  potato: { Hinglish: "Aloo", Telugu: "బంగాళాదుంప" },
  carrots: { Hinglish: "Gajar", Telugu: "క్యారెట్లు" },
  carrot: { Hinglish: "Gajar", Telugu: "క్యారెట్" },
  capsicum: { Hinglish: "Shimla Mirch", Telugu: "క్యాప్సికం" },
  cucumber: { Hinglish: "Kheera", Telugu: "దోసకాయ" },
  ginger: { Hinglish: "Adrak", Telugu: "అల్లం" },
  garlic: { Hinglish: "Lehsun", Telugu: "వెల్లుల్లి" },
  chillies: { Hinglish: "Hari Mirch", Telugu: "పచ్చిమిర్చి" },
  chilli: { Hinglish: "Hari Mirch", Telugu: "పచ్చిమిర్చి" },
  coriander: { Hinglish: "Dhaniya", Telugu: "కొత్తిమీర" },
  mint: { Hinglish: "Pudina", Telugu: "పుదీనా" },
  cabbage: { Hinglish: "Patta Gobhi", Telugu: "క్యాబేజీ" },
  cauliflower: { Hinglish: "Phool Gobhi", Telugu: "కాలీఫ్లవర్" },
  peas: { Hinglish: "Matar", Telugu: "బఠానీలు" },

  // Fruits
  bananas: { Hinglish: "Kele", Telugu: "అరటిపండ్లు" },
  banana: { Hinglish: "Kela", Telugu: "అరటిపండు" },
  apples: { Hinglish: "Seb", Telugu: "యాపిల్స్" },
  apple: { Hinglish: "Seb", Telugu: "యాపిల్" },
  mangoes: { Hinglish: "Aam", Telugu: "మామిడి పండ్లు" },
  mango: { Hinglish: "Aam", Telugu: "మామిడి పండు" },
  oranges: { Hinglish: "Santara", Telugu: "నారింజ పండ్లు" },
  lemons: { Hinglish: "Nimbu", Telugu: "నిమ్మకాయలు" },
  lemon: { Hinglish: "Nimbu", Telugu: "నిమ్మకాయ" },
  grapes: { Hinglish: "Angoor", Telugu: "ద్రాక్ష" },
  papaya: { Hinglish: "Papita", Telugu: "బొప్పాయి" },

  // Dairy & Refrigerated
  milk: { Hinglish: "Doodh", Telugu: "పాలు" },
  paneer: { Hinglish: "Paneer", Telugu: "పనీర్" },
  butter: { Hinglish: "Makkhan", Telugu: "వెన్న" },
  curd: { Hinglish: "Dahi", Telugu: "పెరుగు" },
  yogurt: { Hinglish: "Dahi", Telugu: "పెరుగు" },
  cheese: { Hinglish: "Cheese", Telugu: "చీజ్" },
  cream: { Hinglish: "Malai", Telugu: "మీగడ" },

  // Grains, Flours & Staples
  rice: { Hinglish: "Chawal", Telugu: "బియ్యం" },
  "basmati rice": { Hinglish: "Basmati Chawal", Telugu: "బాస్మతి బియ్యం" },
  "cooked basmati rice": { Hinglish: "Paka Hua Basmati Chawal", Telugu: "వండిన బాస్మతి అన్నం" },
  "cooked rice": { Hinglish: "Paka Hua Chawal", Telugu: "వండిన అన్నం" },
  bread: { Hinglish: "Bread", Telugu: "బ్రెడ్" },
  atta: { Hinglish: "Chakki Atta", Telugu: "గోధుమ పిండి" },
  "chakki fresh atta": { Hinglish: "Chakki Fresh Atta", Telugu: "గోధుమ పిండి" },
  flour: { Hinglish: "Atta", Telugu: "పిండి" },
  oats: { Hinglish: "Oats", Telugu: "ఓట్స్" },
  pasta: { Hinglish: "Pasta", Telugu: "పాస్తా" },
  poha: { Hinglish: "Poha", Telugu: "అటుకులు" },
  rava: { Hinglish: "Suji / Rava", Telugu: "రవ్వ" },
  suji: { Hinglish: "Suji", Telugu: "రవ్వ" },
  dal: { Hinglish: "Dal", Telugu: "పప్పు" },
  lentils: { Hinglish: "Dal", Telugu: "పప్పు" },
  "moong dal": { Hinglish: "Moong Dal", Telugu: "పెసరపప్పు" },
  "toor dal": { Hinglish: "Toor Dal", Telugu: "కందిపప్పు" },
  chana: { Hinglish: "Chana", Telugu: "శనగలు" },

  // Pantry, Oils & Condiments
  "cooking oil": { Hinglish: "Cooking Oil (Tel)", Telugu: "వంట నూనె" },
  oil: { Hinglish: "Tel", Telugu: "నూనె" },
  "cold-pressed cooking oil": { Hinglish: "Cold-Pressed Tel", Telugu: "గానుగ వంట నూనె" },
  ghee: { Hinglish: "Desi Ghee", Telugu: "నెయ్యి" },
  tea: { Hinglish: "Chai Patti", Telugu: "టీ పొడి" },
  "assam tea leaves": { Hinglish: "Assam Chai Patti", Telugu: "అస్సాం టీ పొడి" },
  coffee: { Hinglish: "Coffee", Telugu: "కాఫీ పొడి" },
  sugar: { Hinglish: "Cheeni", Telugu: "చక్కెర" },
  salt: { Hinglish: "Namak", Telugu: "ఉప్పు" },
  turmeric: { Hinglish: "Haldi", Telugu: "పసుపు" },

  // Eggs & Meat
  eggs: { Hinglish: "Anday", Telugu: "గుడ్లు" },
  egg: { Hinglish: "Anda", Telugu: "గుడ్డు" },
  chicken: { Hinglish: "Chicken", Telugu: "చికెన్" },
  fish: { Hinglish: "Machli", Telugu: "చేపలు" },
  mutton: { Hinglish: "Gosht / Mutton", Telugu: "మటన్" },
};

export function translateItemName(rawName: string, lang?: string): string {
  if (!lang || lang === "English" || !rawName) return rawName;
  const target = lang as "Hinglish" | "Telugu";
  const key = rawName.trim().toLowerCase();

  // 1. Direct dictionary match
  if (ITEM_NAME_MAP[key]?.[target]) {
    return ITEM_NAME_MAP[key][target];
  }

  // 2. Substring matching for phrases like "Leftover Rice" or "Fresh Milk"
  for (const [k, map] of Object.entries(ITEM_NAME_MAP)) {
    if (key.includes(k) && map[target]) {
      if (key.includes("leftover") || key.includes("cooked")) {
        return target === "Telugu" ? `మిగిలిన ${map.Telugu}` : `Bacha Hua ${map.Hinglish}`;
      }
      return map[target];
    }
  }

  return rawName;
}

const CATEGORY_MAP: Record<string, { Hinglish: string; Telugu: string }> = {
  All: { Hinglish: "Sabhi (All)", Telugu: "అన్నీ (All)" },
  Vegetables: { Hinglish: "Sabziyan", Telugu: "కూరగాయలు" },
  Fruits: { Hinglish: "Phal", Telugu: "పండ్లు" },
  Dairy: { Hinglish: "Dairy (Doodh & Paneer)", Telugu: "పాల ఉత్పత్తులు" },
  Grains: { Hinglish: "Anaaj", Telugu: "ధాన్యాలు" },
  Pantry: { Hinglish: "Pantry Saman", Telugu: "ప్యాంట్రీ సరుకులు" },
  Meat: { Hinglish: "Meat / Chicken", Telugu: "మాంసం" },
  "Cooked Leftovers": { Hinglish: "Bachi Hui Curry / Leftovers", Telugu: "మిగిలిన ఆహారం" },
  Other: { Hinglish: "Doosra Saman", Telugu: "ఇతరాలు" },
};

export function translateCategory(rawCategory: string, lang?: string): string {
  if (!lang || lang === "English" || !rawCategory) return rawCategory;
  const target = lang as "Hinglish" | "Telugu";
  return CATEGORY_MAP[rawCategory]?.[target] ?? rawCategory;
}

const STORAGE_MAP: Record<string, { Hinglish: string; Telugu: string }> = {
  All: { Hinglish: "Sabhi Jagah", Telugu: "అన్ని నిల్వలు" },
  Refrigerator: { Hinglish: "Fridge", Telugu: "ఫ్రిజ్" },
  Freezer: { Hinglish: "Deep Freezer", Telugu: "డీప్ ఫ్రీజర్" },
  Pantry: { Hinglish: "Pantry Shelf", Telugu: "ప్యాంట్రీ షెల్ఫ్" },
};

export function translateStorage(rawStorage: string, lang?: string): string {
  if (!lang || lang === "English" || !rawStorage) return rawStorage;
  const target = lang as "Hinglish" | "Telugu";
  return STORAGE_MAP[rawStorage]?.[target] ?? rawStorage;
}

const UNIT_MAP: Record<string, { Hinglish: string; Telugu: string }> = {
  kg: { Hinglish: "kg", Telugu: "కేజీలు" },
  litre: { Hinglish: "litre", Telugu: "లీటర్లు" },
  pcs: { Hinglish: "pcs", Telugu: "ముక్కలు" },
  bunch: { Hinglish: "guccha", Telugu: "కట్ట" },
  packet: { Hinglish: "packet", Telugu: "ప్యాకెట్" },
  packets: { Hinglish: "packets", Telugu: "ప్యాకెట్లు" },
  loaf: { Hinglish: "loaf", Telugu: "రొట్టె" },
  bottle: { Hinglish: "bottle", Telugu: "సీసా" },
  bottles: { Hinglish: "bottles", Telugu: "సీసాలు" },
  grams: { Hinglish: "grams", Telugu: "గ్రాములు" },
  bowl: { Hinglish: "katori", Telugu: "గిన్నె" },
  cup: { Hinglish: "cup", Telugu: "కప్పు" },
};

export function translateUnit(rawUnit: string, lang?: string): string {
  if (!lang || lang === "English" || !rawUnit) return rawUnit;
  const target = lang as "Hinglish" | "Telugu";
  const key = rawUnit.trim().toLowerCase();
  return UNIT_MAP[key]?.[target] ?? rawUnit;
}

const RECIPE_MAP: Record<
  string,
  { Hinglish: { title: string; desc: string }; Telugu: { title: string; desc: string } }
> = {
  "Spinach Paneer Curry": {
    Hinglish: {
      title: "Palak Paneer Curry",
      desc: "Taaza palak aur soft paneer ki healthy creamy curry, roti ya chawal ke saath behtareen.",
    },
    Telugu: {
      title: "పాలకూర పనీర్ కూర",
      desc: "తాజా పాలకూర మరియు మెత్తని పనీర్‌తో చేసిన రుచికరమైన కూర, రోటీ లేదా అన్నంతో ఎంతో బాగుంటుంది.",
    },
  },
  "Banana Oat Pancakes": {
    Hinglish: {
      title: "Kele aur Oat Pancakes",
      desc: "Pake hue kele aur healthy oats se bane fluffly pancakes, breakfast ke liye best.",
    },
    Telugu: {
      title: "అరటిపండు ఓట్స్ పాన్‌కేక్",
      desc: "బాగా పండిన అరటిపండ్లు మరియు ఓట్స్‌తో చేసిన ఆరోగ్యకరమైన పాన్‌కేక్‌లు.",
    },
  },
  "Tomato Egg Scramble": {
    Hinglish: {
      title: "Tamatar Anda Bhurji",
      desc: "Chatpata tamatar aur anday ki quick bhurji, 10 minute mein ready.",
    },
    Telugu: {
      title: "టమోటా గుడ్డు ఇగురు / భుర్జీ",
      desc: "తాజా టమోటాలు మరియు గుడ్లతో కేవలం 10 నిమిషాల్లో తయారయ్యే రుచికరమైన వంటకం.",
    },
  },
  "Crispy Leftover Rice Cutlets": {
    Hinglish: {
      title: "Bache Chawal ke Cutlets",
      desc: "Bache hue chawal aur masalon se bane crispy aur tasty snacks.",
    },
    Telugu: {
      title: "రైస్ కట్లెట్స్ (మిగిలిన అన్నంతో)",
      desc: "రాత్రి మిగిలిన అన్నంతో తయారుచేసిన కరకరలాడే రుచికరమైన స్నాక్స్.",
    },
  },
  "Farm Fresh Veggie Stir-Fry": {
    Hinglish: {
      title: "Taza Sabzi Stir-Fry",
      desc: "Kitchen ki bachi hui sabziyon ka healthy aur quick fry.",
    },
    Telugu: {
      title: "తాజా కూరగాయల వేపుడు",
      desc: "కిచెన్‌లో అందుబాటులో ఉన్న కూరగాయలతో సులువుగా చేసే ఆరోగ్యకరమైన ఫ్రై.",
    },
  },
};

export function translateRecipeTitle(rawTitle: string, lang?: string): string {
  if (!lang || lang === "English" || !rawTitle) return rawTitle;
  const target = lang as "Hinglish" | "Telugu";
  return RECIPE_MAP[rawTitle]?.[target]?.title ?? rawTitle;
}

export function translateRecipeDesc(rawTitle: string, fallbackDesc: string, lang?: string): string {
  if (!lang || lang === "English") return fallbackDesc;
  const target = lang as "Hinglish" | "Telugu";
  return RECIPE_MAP[rawTitle]?.[target]?.desc ?? fallbackDesc;
}

const MEAL_SLOT_MAP: Record<string, { Hinglish: string; Telugu: string }> = {
  Breakfast: { Hinglish: "Nashta (Breakfast)", Telugu: "అల్పాహారం (Breakfast)" },
  Lunch: { Hinglish: "Dopahar ka Khana (Lunch)", Telugu: "మధ్యాహ్న భోజనం (Lunch)" },
  Dinner: { Hinglish: "Raat ka Khana (Dinner)", Telugu: "రాత్రి భోజనం (Dinner)" },
  Snack: { Hinglish: "Sham ka Nashta (Snack)", Telugu: "చిరుతిండి (Snack)" },
};

export function translateMealSlot(slot: string, lang?: string): string {
  if (!lang || lang === "English" || !slot) return slot;
  const target = lang as "Hinglish" | "Telugu";
  return MEAL_SLOT_MAP[slot]?.[target] ?? slot;
}

export function translateExpiryStatus(days: number | null, lang?: string): string {
  if (days === null) {
    if (lang === "Telugu") return "గడువు తేదీ లేదు";
    if (lang === "Hinglish") return "Date Set Nahi Hai";
    return "No expiry set";
  }
  if (days < 0) {
    if (lang === "Telugu") return "గడువు ముగిసింది";
    if (lang === "Hinglish") return "Expire Ho Gaya";
    return "Expired";
  }
  if (days === 0) {
    if (lang === "Telugu") return "ఈరోజే గడువు ముగుస్తుంది!";
    if (lang === "Hinglish") return "Aaj Expire Hoga!";
    return "Expiring today!";
  }
  if (days === 1) {
    if (lang === "Telugu") return "రేపే గడువు ముగుస్తుంది!";
    if (lang === "Hinglish") return "Kal Expire Hoga!";
    return "Expiring tomorrow!";
  }
  if (days <= 5) {
    if (lang === "Telugu") return `ఇంకా ${days} రోజులు ఉంది`;
    if (lang === "Hinglish") return `${days} din baqi`;
    return `${days} days left`;
  }
  if (lang === "Telugu") return `తాజా (${days} రోజులు)`;
  if (lang === "Hinglish") return `Taza (${days} din)`;
  return `Fresh (${days}d)`;
}

export interface CookModeStrings {
  backToRecipes: string;
  stepOf: (curr: number, total: number) => string;
  previous: string;
  nextStep: string;
  startTimer: string;
  pauseTimer: string;
  readAloud: string;
  finishCooking: string;
  ingredientsTitle: string;
  askByteTitle: string;
  askBytePlaceholder: string;
  voiceActiveHint: string;
}

const COOK_STRINGS: Record<AppLanguage, CookModeStrings> = {
  English: {
    backToRecipes: "Back to Recipes",
    stepOf: (c, t) => `Step ${c} of ${t}`,
    previous: "Previous",
    nextStep: "Next Step",
    startTimer: "Start Timer",
    pauseTimer: "Pause",
    readAloud: "Read Step",
    finishCooking: "Finish & Update Kitchen",
    ingredientsTitle: "Ingredients Needed",
    askByteTitle: "Ask Byte AI while cooking",
    askBytePlaceholder: "Ask about substitutes, spice level, or timing...",
    voiceActiveHint: "Say 'Next', 'Back', 'Start timer', or 'Repeat'",
  },
  Hinglish: {
    backToRecipes: "Recipes par wapas",
    stepOf: (c, t) => `Step ${c} / ${t}`,
    previous: "Peeche",
    nextStep: "Aage Badho",
    startTimer: "Timer Chalu Karo",
    pauseTimer: "Ruko",
    readAloud: "Step Bolo",
    finishCooking: "Cooking Done & Kitchen Update",
    ingredientsTitle: "Zaroori Saman (Ingredients)",
    askByteTitle: "Cooking ke waqt Byte AI se poochho",
    askBytePlaceholder: "Substitute ya masala ke baare me poochho...",
    voiceActiveHint: "Bolo: 'Aage', 'Peeche', 'Chalu', ya 'Bolo'",
  },
  Telugu: {
    backToRecipes: "వంటకాలకు తిరిగి వెళ్ళండి",
    stepOf: (c, t) => `దశ ${c} / ${t}`,
    previous: "వెనుకకు",
    nextStep: "తదుపరి దశ",
    startTimer: "టైమర్ ప్రారంభించండి",
    pauseTimer: "ఆపండి",
    readAloud: "వినండి",
    finishCooking: "వంట పూర్తయింది & కిచెన్ అప్‌డేట్",
    ingredientsTitle: "కావలసిన పదార్థాలు",
    askByteTitle: "వంట చేసేటప్పుడు Byte AI ని అడగండి",
    askBytePlaceholder: "ప్రత్యామ్నాయాలు లేదా సమయం గురించి అడగండి...",
    voiceActiveHint: "చెప్పండి: 'తదుపరి', 'వెనుకకు', 'టైమర్'",
  },
};

export function getCookModeStrings(lang?: string): CookModeStrings {
  const key = (lang as AppLanguage) || "English";
  return COOK_STRINGS[key] ?? COOK_STRINGS.English;
}

export function translateCookingStep(instruction: string, lang?: string): string {
  if (!lang || lang === "English") return instruction;

  const replacements: Array<[RegExp, Record<"Hinglish" | "Telugu", string>]> = [
    [/\bheat oil\b/gi, { Hinglish: "tel garam karein", Telugu: "నూనె వేడి చేయండి" }],
    [/\bin a pan\b/gi, { Hinglish: "ek pan mein", Telugu: "పాన్‌లో" }],
    [/\bin a bowl\b/gi, { Hinglish: "ek bowl mein", Telugu: "గిన్నెలో" }],
    [/\badd\b/gi, { Hinglish: "daalein", Telugu: "వేయండి" }],
    [/\bchop\b/gi, { Hinglish: "kaat lein", Telugu: "కత్తిరించండి" }],
    [/\bwhisk\b/gi, { Hinglish: "phent lein", Telugu: "బాగా కలపండి" }],
    [/\bmix well\b/gi, { Hinglish: "achhe se milayein", Telugu: "బాగా కలపండి" }],
    [/\bstir\b/gi, { Hinglish: "chalayein", Telugu: "కలపండి" }],
    [/\bcook for\b/gi, { Hinglish: "pakayein", Telugu: "ఉడికించండి" }],
    [/\bminutes\b/gi, { Hinglish: "minute", Telugu: "నిమిషాలు" }],
    [/\bserve hot\b/gi, { Hinglish: "garam serve karein", Telugu: "వేడిగా వడ్డించండి" }],
    [/\bonions\b/gi, { Hinglish: "pyaaz", Telugu: "ఉల్లిపాయలు" }],
    [/\btomatoes\b/gi, { Hinglish: "tamatar", Telugu: "టమాటాలు" }],
    [/\bspinach\b/gi, { Hinglish: "palak", Telugu: "పాలకూర" }],
    [/\bpaneer\b/gi, { Hinglish: "paneer", Telugu: "పనీర్" }],
    [/\beggs\b/gi, { Hinglish: "anday", Telugu: "గుడ్లు" }],
    [/\brice\b/gi, { Hinglish: "chawal", Telugu: "బియ్యం" }],
    [/\bsalt\b/gi, { Hinglish: "namak", Telugu: "ఉప్పు" }],
    [/\bwater\b/gi, { Hinglish: "paani", Telugu: "నీళ్ళు" }],
  ];

  const targetLang = lang as "Hinglish" | "Telugu";
  if (!["Hinglish", "Telugu"].includes(targetLang)) return instruction;

  let out = instruction;
  for (const [regex, map] of replacements) {
    out = out.replace(regex, map[targetLang]);
  }
  return out;
}
