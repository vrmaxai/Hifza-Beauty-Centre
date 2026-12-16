import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Hifza Beauty Centre — Retail & Wholesale, Bhopal)
   Verified Address: Shop No. 114, Jahangirabad Market, near Bazaar Wali Masjid,
                     near Girls School Road, Main Market, Jahangirabad,
                     Bhopal, Madhya Pradesh 462008
   Verified Phone: +91 93006 06008 | Rating: 4.9★ | Established: 2012
   Category: Retail & Wholesale Cosmetics, Jewellery & Personal Care Store
   100% Verified Offerings from Signboard & Google Profile:
   1. Complete Makeup & Branded Cosmetics:
      - Foundations, lipsticks, compact, kajal, eyeliners, eyeshadows & kits
      - Brands noted: Lakme, Maybelline, Nykaa, MAC & genuine imported cosmetics
   2. Skincare, Lip Care, Hair Care & Body Care:
      - Daily skincare, face washes, moisturizers, serums, lip care
      - Shampoos, hair serums, oils, body lotions & personal care essentials
   3. Parlour Products (Wholesale & Retail):
      - Facial kits, bleach, wax, salon tools & beauty parlour bulk supplies
   4. Imitation Jewellery, Perfumes & Deos:
      - Trendy imitation jewellery & accessories
      - Long-lasting perfumes, body mists & deodorants
   5. Wholesale-Style Pricing & Services (Since 2012):
      - Low wholesale & discounted retail prices, wide variety & good quality
      - In-store shopping, in-store pickup, delivery & shipping options
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Hifza Beauty Centre team';
const SHOP_WORD = 'retail and wholesale cosmetics and beauty store';
const PRODUCT_WORD = 'makeup products, skincare, hair & body care, imported cosmetics, parlour products, imitation jewellery or perfumes & deos';

// Verified Product & Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'makeup|lipstick|foundation|lakme|maybelline|nykaa|mac|cosmetics',    w: 10, variants: [['Branded Makeup (Lakme / Maybelline / Nykaa / MAC)', 5], ['Bridal & Daily Makeup Products', 4]] },
  { n: 'skincare|skin care|lip care|hair care|body care|personal care',      w: 9,  variants: [['Skincare & Lip Care Essentials', 5], ['Hair Care & Body Care Products', 4]] },
  { n: 'imported|parlour|parlor|salon|facial kit|wholesale',                 w: 10, variants: [['Imported Cosmetics', 5], ['Beauty Parlour Products (Wholesale)', 5]] },
  { n: 'jewellery|jewelry|imitation|bangles|earrings|accessories',           w: 8,  variants: [['Imitation Jewellery & Accessories', 5]] },
  { n: 'perfume|perfumes|deo|deodorant|fragrance|mist',                      w: 8,  variants: [['Perfumes & Deodorants', 5]] },
];

// Dedicated Local SEO Keywords covering Jahangirabad, Main Market, Bazaar Wali Masjid & Bhopal
const SEO_KEYWORDS = [
  'best cosmetics shop in Jahangirabad Bhopal',
  'Hifza Beauty Centre Jahangirabad Bhopal',
  'wholesale cosmetics store in Bhopal Madhya Pradesh',
  'makeup shop near Bazaar Wali Masjid Jahangirabad',
  'branded cosmetics shop in Jahangirabad Main Market',
  'beauty parlour products wholesale in Bhopal',
  'imported cosmetics store in Bhopal',
  'Lakme Maybelline and Nykaa cosmetics in Bhopal',
  'skincare and hair care shop in Jahangirabad Bhopal',
  'imitation jewellery and cosmetics shop in Bhopal',
  'perfumes and deo shop in Jahangirabad Market',
  'affordable makeup and personal care store in Bhopal',
  'retail and wholesale beauty store in Bhopal 462008',
  'cosmetics shop near Girls School Road Jahangirabad',
  'trusted beauty centre in Jahangirabad since 2012',
  'budget friendly cosmetics wholesale in Bhopal',
  'best ladies beauty shop in Jahangirabad Bhopal',
  'top rated cosmetics store in Bhopal Madhya Pradesh',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to Hifza Beauty Centre
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Bhopal market location: Shop No. 114 in Jahangirabad Main Market, near Bazaar Wali Masjid and Girls School Road, Bhopal — super easy to locate',
    must: /bhopal|jahangirabad|bazaar wali masjid|girls school|main market|shop no|114|462008|location|market/i,
  },
  makeup_products: {
    id: 'makeup_products',
    text: 'complete range of makeup products: lipsticks, foundations, compacts, kajal, eyeliners and bridal makeup kits in fresh shades',
    must: /makeup|make up|lipstick|foundation|compact|kajal|eyeliner|cosmetic|cosmetics|kit|shade|shades/i,
  },
  branded_cosmetics: {
    id: 'branded_cosmetics',
    text: 'genuine branded cosmetics: trusted brands like Lakme, Maybelline, Nykaa and MAC available under one roof at discounted rates',
    must: /lakme|maybelline|nykaa|mac|brand|branded|genuine|original|cosmetic|cosmetics/i,
  },
  skincare_lipcare: {
    id: 'skincare_lipcare',
    text: 'skincare and lip care essentials: everyday face washes, creams, moisturizers, serums and nourishing lip care products',
    must: /skincare|skin care|lip care|lip balm|face wash|cream|moisturizer|serum|skin|lip/i,
  },
  hair_body_care: {
    id: 'hair_body_care',
    text: 'hair care and body care range: shampoos, conditioners, hair serums, oils, body lotions and daily personal care items',
    must: /hair care|body care|shampoo|conditioner|hair serum|oil|body lotion|lotion|personal care|hair/i,
  },
  imported_cosmetics: {
    id: 'imported_cosmetics',
    text: 'imported cosmetics variety: hard-to-find imported beauty and makeup products stocked fresh at fair prices',
    must: /imported|international|foreign|cosmetic|cosmetics|makeup|beauty|genuine|variety/i,
  },
  parlour_products: {
    id: 'parlour_products',
    text: 'beauty parlour products and salon supplies: complete range of facial kits, waxing, bleach and parlour consumables at wholesale rates',
    must: /parlour|parlor|salon|facial kit|wax|bleach|bulk|professional|beautician|supplies/i,
  },
  imitation_jewellery: {
    id: 'imitation_jewellery',
    text: 'stylish imitation jewellery: pretty artificial jewellery, festive earrings, bangles and matching accessories right alongside cosmetics',
    must: /jewellery|jewelry|imitation|artificial|earrings|bangles|necklace|accessories|bridal|festive/i,
  },
  perfumes_deos: {
    id: 'perfumes_deos',
    text: 'perfumes and deodorants: pleasant, long-lasting perfumes, body mists and everyday deos for men and women',
    must: /perfume|perfumes|deo|deodorant|deodorants|fragrance|scent|mist|smell/i,
  },
  wholesale_retail_rates: {
    id: 'wholesale_retail_rates',
    text: 'wholesale and discounted retail pricing: genuinely low, budget-friendly rates for both single retail buyers and bulk wholesale shoppers (do not mention exact rupee amounts)',
    must: /wholesale|retail|discount|discounted|price|prices|pricing|rate|rates|affordable|budget|reasonable|cost|cheap|value/i,
  },
  pickup_delivery: {
    id: 'pickup_delivery',
    text: 'quick shopping, pickup and delivery convenience: straightforward in-store shopping plus handy pickup, delivery and shipping options',
    must: /pickup|pick up|delivery|deliver|shipping|quick|fast|convenient|easy|order|service|staff/i,
  },
  trusted_2012: {
    id: 'trusted_2012',
    text: 'trusted Jahangirabad beauty staple since 2012: over a decade of consistent product quality, huge variety and polite counter service',
    must: /2012|years|old|trusted|trust|staple|quality|variety|genuine|reliable|regular|again/i,
  },
};

// Frontend hifza-beauty-centre-bhopal/app/page.js ke exact short chip labels (strict isolation + compact fit)
const CHIPS = {
  'Makeup Products': {
    id: 'chip_makeup',
    text: 'complete range of makeup products including lipsticks, foundations, compacts, kajal and bridal kits',
    must: /makeup|make up|lipstick|foundation|compact|kajal|eyeliner|cosmetic|cosmetics/i,
    forbid: /jewellery|jewelry|imitation|perfume|deo|deodorant|shampoo|hair oil|facial kit/i,
    strictRule: 'Focus strictly on Makeup Products (lipsticks, foundations, compacts, kajal, bridal makeup items). Do NOT mention imitation jewellery, perfumes/deos, hair care, or parlour facial kits.',
    personas: [
      'a woman from Jahangirabad Bhopal who bought daily and festive makeup items here and loved the shade variety and discounted pricing',
      'a college girl in Bhopal picking up lipsticks, compact and eyeliner at Hifza Beauty Centre, upbeat and happy tone',
    ],
    buyerLines: [
      'You bought lipsticks, foundation and daily makeup essentials here.',
      'You picked up a festive makeup kit from Hifza Beauty Centre.',
    ],
    openers: [
      'start with shopping for makeup products at Hifza Beauty Centre in Jahangirabad',
      'start with the huge variety of lipsticks, foundations and makeup shades available here',
    ],
    middleFlows: [
      'highlight the wide shade range, genuine quality and wholesale-style discounted rates on everyday and festive makeup',
    ],
    seoKeywords: [
      'best cosmetics shop in Jahangirabad Bhopal',
      'makeup shop near Bazaar Wali Masjid Jahangirabad',
      'Hifza Beauty Centre Jahangirabad Bhopal',
      'affordable makeup and personal care store in Bhopal',
    ],
  },
  'Branded Cosmetics': {
    id: 'chip_branded',
    text: 'authentic branded cosmetics including Lakme, Maybelline, Nykaa and MAC at fair prices',
    must: /lakme|maybelline|nykaa|mac|brand|branded|original|genuine/i,
    forbid: /jewellery|jewelry|imitation|perfume|deo|deodorant|shampoo|wax/i,
    strictRule: 'Focus strictly on Branded Cosmetics (Lakme, Maybelline, Nykaa, MAC and authentic branded beauty products). Do NOT mention imitation jewellery, perfumes/deos, or parlour waxing.',
    personas: [
      'a makeup shopper in Bhopal happy to find Lakme, Maybelline, Nykaa and MAC products in Jahangirabad at discounted rates',
      'a regular buyer who trusts Hifza Beauty Centre for genuine branded cosmetics without overpaying',
    ],
    buyerLines: [
      'You bought Lakme and Maybelline cosmetics here.',
      'You picked up Nykaa and MAC beauty products at discounted prices.',
    ],
    openers: [
      'start with finding genuine Lakme, Maybelline, Nykaa or MAC cosmetics at Hifza Beauty Centre',
      'start with how nicely branded cosmetics are stocked at wholesale-style prices in Jahangirabad',
    ],
    middleFlows: [
      'mention getting original Lakme, Maybelline, Nykaa or MAC essentials in one quick stop at budget-friendly rates',
    ],
    seoKeywords: [
      'Lakme Maybelline and Nykaa cosmetics in Bhopal',
      'branded cosmetics shop in Jahangirabad Main Market',
      'Hifza Beauty Centre Jahangirabad Bhopal',
    ],
  },
  'Skincare & Lip Care': {
    id: 'chip_skincare',
    text: 'everyday skincare and lip care essentials including face washes, creams, moisturizers, serums and lip balms',
    must: /skincare|skin care|lip care|lip balm|face wash|cream|moisturizer|serum|skin|lip/i,
    forbid: /jewellery|jewelry|imitation|perfume|deo|deodorant|parlour|salon|foundation/i,
    strictRule: 'Focus strictly on Skincare and Lip Care products (face washes, creams, serums, moisturizers, lip balms). Do NOT mention imitation jewellery, perfumes/deos, parlour supplies, or heavy makeup.',
    personas: [
      'a woman from Bhopal picking up daily skincare and lip care essentials at Hifza Beauty Centre, practical and pleased tone',
    ],
    buyerLines: [
      'You bought daily skincare creams, face wash and lip care products here.',
    ],
    openers: [
      'start with shopping for skincare and lip care essentials at Hifza Beauty Centre',
      'start with the fresh stock of daily skincare and lip care items in Jahangirabad',
    ],
    middleFlows: [
      'highlight the good variety of genuine face washes, moisturizers, serums and lip care items at very reasonable rates',
    ],
    seoKeywords: [
      'skincare and hair care shop in Jahangirabad Bhopal',
      'affordable makeup and personal care store in Bhopal',
      'Hifza Beauty Centre Jahangirabad Bhopal',
    ],
  },
  'Hair & Body Care': {
    id: 'chip_hair_body',
    text: 'hair care and body care products including shampoos, hair serums, oils, body lotions and personal care items',
    must: /hair care|body care|shampoo|conditioner|hair serum|oil|body lotion|lotion|personal care/i,
    forbid: /jewellery|jewelry|imitation|perfume|deo|deodorant|lipstick|kajal|foundation/i,
    strictRule: 'Focus strictly on Hair Care and Body Care products (shampoos, hair serums, oils, body lotions, personal care). Do NOT mention imitation jewellery, perfumes/deos, or lipsticks/foundations.',
    personas: [
      'a family shopper from Jahangirabad Bhopal buying hair care and body care essentials at wholesale-style prices, warm and straightforward tone',
    ],
    buyerLines: [
      'You picked up shampoos, hair serum and body lotions here.',
    ],
    openers: [
      'start with buying hair care and body care products at Hifza Beauty Centre in Bhopal',
      'start with how easy it is to get all daily hair and body care essentials in one stop',
    ],
    middleFlows: [
      'mention the fresh stock of shampoos, hair serums and body care products at budget-friendly discounted rates',
    ],
    seoKeywords: [
      'skincare and hair care shop in Jahangirabad Bhopal',
      'affordable makeup and personal care store in Bhopal',
      'Hifza Beauty Centre Jahangirabad Bhopal',
    ],
  },
  'Imported Cosmetics': {
    id: 'chip_imported',
    text: 'genuine imported cosmetics and international beauty finds at fair discounted rates',
    must: /imported|international|cosmetic|cosmetics|beauty|genuine/i,
    forbid: /jewellery|jewelry|imitation|perfume|deo|deodorant|shampoo|wax/i,
    strictRule: 'Focus strictly on Imported Cosmetics and international beauty products. Do NOT mention imitation jewellery, perfumes/deos, or parlour waxing.',
    personas: [
      'a beauty lover in Bhopal excited to find genuine imported cosmetics right in Jahangirabad Main Market without paying mall markups',
    ],
    buyerLines: [
      'You bought genuine imported cosmetics here.',
    ],
    openers: [
      'start with finding genuine imported cosmetics at Hifza Beauty Centre in Jahangirabad',
      'start with how impressive their imported cosmetics collection is for the price',
    ],
    middleFlows: [
      'highlight the authentic quality and variety of imported cosmetics stocked at very reasonable rates',
    ],
    seoKeywords: [
      'imported cosmetics store in Bhopal',
      'Hifza Beauty Centre Jahangirabad Bhopal',
      'best cosmetics shop in Jahangirabad Bhopal',
    ],
  },
  'Parlour Products': {
    id: 'chip_parlour',
    text: 'complete beauty parlour products and salon supplies available at wholesale prices',
    must: /parlour|parlor|salon|facial kit|wax|bleach|bulk|supplies|beautician/i,
    forbid: /jewellery|jewelry|imitation|perfume|deo|deodorant|lip balm/i,
    strictRule: 'Focus strictly on Beauty Parlour Products and salon supplies (facial kits, bleach, wax, bulk parlour stock). Do NOT mention imitation jewellery, perfumes/deos, or lip balms.',
    personas: [
      'a beauty parlour owner / makeup artist in Bhopal who buys bulk parlour products from Hifza Beauty Centre at wholesale rates, crisp and appreciative tone',
    ],
    buyerLines: [
      'You purchased beauty parlour supplies and facial kits in bulk here.',
    ],
    openers: [
      'start with sourcing beauty parlour products from Hifza Beauty Centre in Jahangirabad',
      'start with how dependable their wholesale parlour supplies and rates are in Bhopal',
    ],
    middleFlows: [
      'mention getting fresh facial kits, salon essentials and bulk parlour stock under one roof at genuine wholesale prices',
    ],
    seoKeywords: [
      'beauty parlour products wholesale in Bhopal',
      'wholesale cosmetics store in Bhopal Madhya Pradesh',
      'Hifza Beauty Centre Jahangirabad Bhopal',
    ],
  },
  'Imitation Jewellery': {
    id: 'chip_jewellery',
    text: 'stylish imitation jewellery, festive earrings, bangles and matching accessories',
    must: /jewellery|jewelry|imitation|artificial|earrings|bangles|necklace|accessories/i,
    forbid: /shampoo|hair oil|facial kit|wax|bleach|perfume|deo|deodorant/i,
    strictRule: 'Focus strictly on Imitation Jewellery and fashion accessories (earrings, bangles, festive sets). Do NOT mention shampoos, parlour supplies, or perfumes/deos.',
    personas: [
      'a shopper in Jahangirabad Bhopal picking up matching imitation jewellery for a wedding function, pleased with the trendy designs and low cost',
    ],
    buyerLines: [
      'You bought pretty imitation jewellery and matching accessories here.',
    ],
    openers: [
      'start with shopping for imitation jewellery at Hifza Beauty Centre in Jahangirabad',
      'start with how nice and affordable their imitation jewellery designs looked',
    ],
    middleFlows: [
      'highlight the trendy earrings, bangles and festive imitation jewellery variety available at budget-friendly rates',
    ],
    seoKeywords: [
      'imitation jewellery and cosmetics shop in Bhopal',
      'Hifza Beauty Centre Jahangirabad Bhopal',
      'best ladies beauty shop in Jahangirabad Bhopal',
    ],
  },
  'Perfumes & Deos': {
    id: 'chip_perfumes',
    text: 'pleasant, long-lasting perfumes, body mists and everyday deodorants',
    must: /perfume|perfumes|deo|deodorant|deodorants|fragrance|scent|mist/i,
    forbid: /jewellery|jewelry|imitation|facial kit|wax|shampoo|lipstick/i,
    strictRule: 'Focus strictly on Perfumes, Body Mists and Deodorants. Do NOT mention imitation jewellery, parlour supplies, shampoos, or lipsticks.',
    personas: [
      'a customer from Bhopal picking up perfumes and daily deos at Hifza Beauty Centre, straightforward and satisfied tone',
    ],
    buyerLines: [
      'You bought long-lasting perfumes and deodorants here.',
    ],
    openers: [
      'start with picking up perfumes and deos at Hifza Beauty Centre in Jahangirabad',
      'start with the nice fragrance variety in perfumes and deodorants available here',
    ],
    middleFlows: [
      'mention the pleasant long-lasting fragrances and wholesale-style discounted rates on perfumes and deos',
    ],
    seoKeywords: [
      'perfumes and deo shop in Jahangirabad Market',
      'Hifza Beauty Centre Jahangirabad Bhopal',
      'retail and wholesale beauty store in Bhopal 462008',
    ],
  },
  'Wholesale & Retail Rates': {
    id: 'chip_rates',
    text: 'low wholesale-style and discounted retail prices with great quality for the cost',
    must: /wholesale|retail|discount|discounted|price|prices|pricing|rate|rates|affordable|budget|reasonable|cost|value/i,
  },
  'Pickup & Delivery': {
    id: 'chip_delivery',
    text: 'quick in-store shopping plus convenient pickup, delivery and shipping options',
    must: /pickup|pick up|delivery|deliver|shipping|quick|fast|convenient|easy|order|service/i,
  },
  'Trusted Since 2012': {
    id: 'chip_since_2012',
    text: 'long-running Jahangirabad beauty store trusted since 2012 for genuine quality and variety',
    must: /2012|years|old|trusted|trust|staple|quality|variety|genuine|reliable/i,
  },
  'Jahangirabad Bhopal': {
    id: 'chip_location',
    text: 'easy-to-find Shop No. 114 near Bazaar Wali Masjid and Girls School Road in Jahangirabad Main Market, Bhopal',
    must: /bhopal|jahangirabad|bazaar wali masjid|girls school|main market|114|location|market/i,
  },
};

const ALL_TOPICS = [
  'location', 'makeup_products', 'branded_cosmetics', 'skincare_lipcare',
  'hair_body_care', 'imported_cosmetics', 'parlour_products',
  'imitation_jewellery', 'perfumes_deos', 'wholesale_retail_rates',
  'pickup_delivery', 'trusted_2012',
];

// Neutral supporting topics safe to pair with ANY product chip (never introduces another unrelated category)
const SUPPORTING_TOPICS = [
  'location', 'wholesale_retail_rates', 'pickup_delivery', 'trusted_2012',
];

// Socio-Economic Class Matrix (Jahangirabad, Old Bhopal, New Bhopal shoppers & parlour owners)
const PERSONAS = [
  { id: 'jahangirabad_local', cls: 'mass', text: 'a local shopper from Jahangirabad / Main Market Bhopal, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'parlour_owner', cls: 'upper', text: 'a beauty parlour owner or makeup artist in Bhopal buying wholesale parlour products and branded cosmetics here, crisp and appreciative of genuine rates' },
  { id: 'college_shopper', cls: 'middle', text: 'a college student in Bhopal buying Lakme, Maybelline, skincare, lip care and imitation jewellery on a budget, upbeat and genuine tone' },
  { id: 'bridal_family', cls: 'upper', text: 'a family shopping for wedding makeup kits, perfumes, deos and imitation jewellery in Jahangirabad, warm and happy with the variety' },
  { id: 'regular_2012', cls: 'middle', text: 'a longtime Bhopal customer who has been visiting Hifza Beauty Centre since its early years for consistent quality and wholesale pricing' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense buyer, few words, says only what mattered about low prices and good product quality' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like makeup, cosmetics, wholesale, Lakme, skincare, jewellery, perfume, parlour, quality',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with what you bought (makeup, Lakme/Maybelline/Nykaa/MAC cosmetics, skincare, hair care, parlour products, imitation jewellery or perfumes)',
  'start with visiting Hifza Beauty Centre near Bazaar Wali Masjid in Jahangirabad Market, Bhopal',
  'start with the wholesale-style discounted prices and wide product variety',
  'start with how quick and straightforward the shopping experience felt',
  'start with being a regular customer since this shop has been running in Jahangirabad since 2012',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity
const MIDDLE_FLOWS = [
  'mention finding genuine brands like Lakme, Maybelline, Nykaa, MAC and imported cosmetics at wholesale-style discounted prices',
  'highlight the complete one-stop range across skincare, lip care, hair care, body care, perfumes, deos and imitation jewellery',
  'describe how convenient it is for parlour owners and retail shoppers to get fresh bulk or single items quickly in Jahangirabad Main Market',
  'talk about the solid product quality for the cost, polite counter help and handy pickup or delivery options',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Hifza Beauty Centre team',
  'end by saying you would recommend Hifza Beauty Centre to anyone in Bhopal looking for budget-friendly cosmetics',
  'end by saying you will definitely shop here again whenever you need makeup or personal care items',
  'end with a short plain remark about getting great quality at wholesale-like rates',
  'end with one line about it being a dependable beauty store in Jahangirabad Main Market',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You bought Lakme and Maybelline makeup along with skincare essentials here.',
  'You sourced beauty parlour products in bulk at wholesale rates.',
  'You picked up imported cosmetics, perfumes and matching imitation jewellery.',
  'You shopped for daily hair care, body care and lip care items in Jahangirabad.',
  'You ordered cosmetics for quick in-store pickup at Shop No. 114.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Great wholesale-style rates and genuine Lakme makeup at Hifza Beauty Centre in Jahangirabad.',
    'Visited Hifza Beauty Centre near Bazaar Wali Masjid in Jahangirabad for Maybelline cosmetics, skincare and perfumes, huge variety, fresh stock and very budget-friendly prices.',
    'Stopped by Shop No. 114 in Jahangirabad Main Market near Girls School Road to pick up makeup, skincare and parlour supplies, and Hifza Beauty Centre had everything in one place. They stock trusted brands like Lakme, Maybelline, Nykaa and MAC along with imported cosmetics, hair care, perfumes and imitation jewellery. Shopping was quick and straightforward, the quality felt genuine for the cost, and the wholesale-style pricing easily beats regular retail stores in Bhopal.',
  ],
  HINGLISH: [
    'jahangirabad bhopal me wholesale rate par genuine makeup aur cosmetics mil gaye.',
    'bazaar wali masjid ke paas Hifza Beauty Centre se Lakme makeup, skincare aur perfume liya, variety bahut achhi hai aur rate bhi budget friendly laga.',
    'jahangirabad main market me Shop No. 114 par Hifza Beauty Centre gayi thi parlour products aur daily cosmetics lene ke liye aur ek hi jagah par sab kuch mil gaya. Yahan Lakme, Maybelline, Nykaa, MAC ke saath imported cosmetics, hair care, imitation jewellery aur perfumes sab fresh stock me the. Pricing bilkul wholesale jaisi reasonable thi aur quality bhi genuine nikli, Bhopal me beauty shopping ke liye kaafi bharosemand dukaan hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the products bought, variety, genuine quality and wholesale-style pricing.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full shopping experience in Jahangirabad Market Bhopal from product selection and brands to pricing and quick service.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt shopping story covering the visit to Shop No. 114 Jahangirabad, exact beauty items checked, authentic quality, wholesale/retail value and convenience.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'dukaan', 'sasta', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'hifza', 'beauty', 'centre', 'center', 'jahangirabad', 'bhopal', 'madhya', 'pradesh',
  'main', 'market', 'bazaar', 'wali', 'masjid', 'cosmetics', 'store', 'shop', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Length-Aware + Strict Alignment) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Hifza Beauty Centre').slice(0, 120);
  const category = String(body.category || 'RETAIL & WHOLESALE COSMETICS STORE IN JAHANGIRABAD, BHOPAL').slice(0, 200);
  const description = String(
    body.description ||
      'Established in 2012 at Shop No. 114, Jahangirabad Market, near Bazaar Wali Masjid & Girls School Road, Main Market, Bhopal, Hifza Beauty Centre is a retail and wholesale cosmetics and personal care shop carrying makeup products, Lakme, Maybelline, Nykaa, MAC, imported cosmetics, skincare, lip care, hair care, body care, parlour products, imitation jewellery, perfumes and deos at wholesale-style discounted prices with pickup and delivery.'
  ).slice(0, 600);
  const city = String(body.city || 'Jahangirabad, Bhopal, Madhya Pradesh').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isProductChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isProductChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isProductChip
    ? { id: `chip_${activeChip.id}`, cls: 'upper', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isProductChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isProductChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isProductChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real shoppers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isProductChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isProductChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Bhopal / MP shopper on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Cosmetics/brand/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You shopped at this ${SHOP_WORD} for ${isProductChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isProductChip ? `- STRICT CATALOG BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Hifza Beauty Centre" once naturally.` : '- Do not repeat the full shop name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human shopper praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- STORE ACCURACY: This is a retail & wholesale cosmetics, jewellery, perfume and parlour-product store (NOT a salon/parlour giving haircuts or facials). Never claim you got a haircut, facial treatment, or bridal makeup done in a chair here.
- No fake facts: no other shop names, no exact rupee prices, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Hifza Beauty Centre'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated product.' };
    if (/\b(haircut|hair cut|blowdry|hair spa|keratin|botox)\b/i.test(review)) {
      return { ok: false, error: 'Claimed salon service at a cosmetics retail/wholesale store.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
