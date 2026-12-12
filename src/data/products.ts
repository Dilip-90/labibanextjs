import type {
  ColorFamily,
  Product,
  ProductColor,
  ProductVariant,
  Size,
} from "@/types";
import type { Localized } from "@/i18n/config";

/*
 * Photography: seven frames of the Mokmol long-sleeve garment are available,
 * one per colourway. Dress-shaped women's styles use the frame that matches
 * the colour the shopper selects. Styles with no photography fall back to the
 * branded placeholder below.
 */
export const PLACEHOLDER_IMAGE = "/images/placeholder-product.png";

const PHOTO: Record<string, string> = {
  "emerald-green": "/images/product_1.jpeg",
  "crimson-rose": "/images/product_2.jpeg",
  "lilac-mist": "/images/product_3.jpeg",
  "pearl-grey": "/images/product_4.jpeg",
  "blush-pink": "/images/product_5.jpeg",
  "ash-grey": "/images/product_6.jpeg",
  "midnight-navy": "/images/product_7.jpeg",
};

type ColorDef = {
  name: Localized;
  hex: string;
  shadeHex: string;
  family: ColorFamily;
};

const COLOR_BOOK: Record<string, ColorDef> = {
  "emerald-green": {
    name: { en: "Emerald Green", ar: "أخضر زمردي", bn: "এমারেল্ড গ্রিন" },
    hex: "#16584A",
    shadeHex: "#0F3F35",
    family: "jewel",
  },
  "crimson-rose": {
    name: { en: "Crimson Rose", ar: "قرمزي وردي", bn: "ক্রিমসন রোজ" },
    hex: "#C21E4B",
    shadeHex: "#8E1538",
    family: "jewel",
  },
  "lilac-mist": {
    name: { en: "Lilac Mist", ar: "ليلكي فاتح", bn: "লাইলাক মিস্ট" },
    hex: "#B7A5CE",
    shadeHex: "#9583B0",
    family: "pastel",
  },
  "pearl-grey": {
    name: { en: "Pearl Grey", ar: "رمادي لؤلؤي", bn: "পার্ল গ্রে" },
    hex: "#D6D2CB",
    shadeHex: "#B4AFA6",
    family: "neutral",
  },
  "blush-pink": {
    name: { en: "Blush Pink", ar: "زهري فاتح", bn: "ব্লাশ পিংক" },
    hex: "#E9BFC4",
    shadeHex: "#CF9CA3",
    family: "pastel",
  },
  "ash-grey": {
    name: { en: "Ash Grey", ar: "رمادي رمادي", bn: "অ্যাশ গ্রে" },
    hex: "#8E8B86",
    shadeHex: "#6E6B67",
    family: "neutral",
  },
  "midnight-navy": {
    name: { en: "Midnight Navy", ar: "كحلي داكن", bn: "মিডনাইট নেভি" },
    hex: "#1F2A44",
    shadeHex: "#141C2F",
    family: "dark",
  },
  black: {
    name: { en: "Black", ar: "أسود", bn: "কালো" },
    hex: "#14110E",
    shadeHex: "#000000",
    family: "dark",
  },
  white: {
    name: { en: "Off White", ar: "أبيض مائل", bn: "অফ হোয়াইট" },
    hex: "#F7F5F1",
    shadeHex: "#E3DFD7",
    family: "neutral",
  },
  navy: {
    name: { en: "Navy", ar: "كحلي", bn: "নেভি" },
    hex: "#1F2A44",
    shadeHex: "#141C2F",
    family: "dark",
  },
  olive: {
    name: { en: "Olive", ar: "زيتي", bn: "অলিভ" },
    hex: "#5C6248",
    shadeHex: "#464B36",
    family: "neutral",
  },
  sand: {
    name: { en: "Sand", ar: "رملي", bn: "স্যান্ড" },
    hex: "#D9C9AE",
    shadeHex: "#BFAE90",
    family: "neutral",
  },
  charcoal: {
    name: { en: "Charcoal", ar: "فحمي", bn: "চারকোল" },
    hex: "#3A3A38",
    shadeHex: "#272726",
    family: "dark",
  },
};

const FABRIC: Record<string, Localized> = {
  mokmol: {
    en: "Mokmol knit, 240 gsm",
    ar: "قماش مكمل، ٢٤٠ غ/م²",
    bn: "মকমল নিট, ২৪০ জিএসএম",
  },
  crepe: {
    en: "Viscose crepe, 180 gsm",
    ar: "كريب فيسكوز، ١٨٠ غ/م²",
    bn: "ভিসকস ক্রেপ, ১৮০ জিএসএম",
  },
  georgette: {
    en: "Poly georgette, 120 gsm",
    ar: "جورجيت بوليستر، ١٢٠ غ/م²",
    bn: "পলি জর্জেট, ১২০ জিএসএম",
  },
  jersey: {
    en: "Cotton jersey, 200 gsm",
    ar: "جيرسي قطني، ٢٠٠ غ/م²",
    bn: "কটন জার্সি, ২০০ জিএসএম",
  },
  poplin: {
    en: "Cotton poplin, 110 gsm",
    ar: "بوبلين قطني، ١١٠ غ/م²",
    bn: "কটন পপলিন, ১১০ জিএসএম",
  },
  linen: {
    en: "Linen blend, 160 gsm",
    ar: "خلطة كتان، ١٦٠ غ/م²",
    bn: "লিনেন মিশ্রণ, ১৬০ জিএসএম",
  },
  twill: {
    en: "Cotton twill, 140 gsm",
    ar: "تويل قطني، ١٤٠ غ/م²",
    bn: "কটন টুইল, ১৪০ জিএসএম",
  },
  oxford: {
    en: "Oxford cotton, 130 gsm",
    ar: "قطن أوكسفورد، ١٣٠ غ/م²",
    bn: "অক্সফোর্ড কটন, ১৩০ জিএসএম",
  },
};

const FIT: Record<string, Localized> = {
  regular: { en: "Regular fit", ar: "قَصّة معتادة", bn: "রেগুলার ফিট" },
  relaxed: { en: "Relaxed fit", ar: "قَصّة واسعة", bn: "রিল্যাক্সড ফিট" },
  slim: { en: "Slim fit", ar: "قَصّة ضيقة", bn: "স্লিম ফিট" },
  aline: { en: "A-line cut", ar: "قَصّة حرف A", bn: "এ-লাইন কাট" },
  straight: { en: "Straight cut", ar: "قَصّة مستقيمة", bn: "স্ট্রেইট কাট" },
  wrap: { en: "Wrap front", ar: "بأمام متقاطع", bn: "র‍্যাপ ফ্রন্ট" },
};

const CARE: Record<string, Localized> = {
  machine: {
    en: "Machine wash cold, dry flat, warm iron.",
    ar: "يُغسل في الغسالة بماء بارد، يُجفَّف مسطحاً، ويُكوى على حرارة متوسطة.",
    bn: "ঠান্ডা পানিতে মেশিন ওয়াশ, সমতলে শুকান, মাঝারি আঁচে আয়রন।",
  },
  gentle: {
    en: "Gentle cycle cold, hang to dry, cool iron.",
    ar: "دورة لطيفة بماء بارد، يُعلَّق للتجفيف، ويُكوى على حرارة منخفضة.",
    bn: "ঠান্ডা পানিতে জেন্টল সাইকেল, ঝুলিয়ে শুকান, কম আঁচে আয়রন।",
  },
  hand: {
    en: "Hand wash cold, do not wring, dry in shade.",
    ar: "يُغسل يدوياً بماء بارد، دون عصر، ويُجفَّف في الظل.",
    bn: "ঠান্ডা পানিতে হাতে ধুয়ে নিন, মোচড়াবেন না, ছায়ায় শুকান।",
  },
};

const ALL: Size[] = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const CORE: Size[] = ["S", "M", "L", "XL", "2XL"];
const MENS: Size[] = ["S", "M", "L", "XL", "2XL"];

export const ALL_SIZES: Size[] = ALL;

type Seed = {
  id: string;
  slug: string;
  name: Localized;
  short: Localized;
  desc: Localized;
  cat: "women" | "men";
  sub: string;
  price: number;
  salePrice?: number;
  sizes: Size[];
  colors: string[];
  /** Dress-shaped women's styles map colourways to the matching photograph. */
  photo: boolean;
  fabric: keyof typeof FABRIC;
  fit: keyof typeof FIT;
  care: keyof typeof CARE;
  rating: number;
  reviews: number;
  featured?: boolean;
  isNew?: boolean;
  best?: boolean;
  daysAgo: number;
};

const seeds: Seed[] = [
  /* ---------- Women · Kolos & Maxi ---------- */
  {
    id: "w01",
    slug: "mokmol-long-sleeve-kolos",
    name: {
      en: "Mokmol Long Sleeve Kolos",
      ar: "كلوس مكمل بأكمام طويلة",
      bn: "মকমল লং স্লিভ কলস",
    },
    short: {
      en: "Full-length kolos in our own Mokmol knit, with set-in long sleeves.",
      ar: "كلوس بطول كامل من قماش مكمل الخاص بنا، بأكمام طويلة مخيطة.",
      bn: "নিজস্ব মকমল নিটে ফুল-লেংথ কলস, সেট-ইন লং স্লিভসহ।",
    },
    desc: {
      en: "Our best-known style, cut to the ankle with long set-in sleeves and a plain round neck. The Mokmol knit has enough weight to hang straight without clinging, and the colour is fixed before cutting so it holds through repeated washing.",
      ar: "أشهر تصاميمنا، مقصوص إلى الكاحل بأكمام طويلة مخيطة وياقة دائرية سادة. قماش مكمل بوزن كافٍ لينسدل بشكل مستقيم دون التصاق، ويُثبَّت لونه قبل القص ليبقى ثابتاً بعد الغسل المتكرر.",
      bn: "আমাদের সবচেয়ে পরিচিত ডিজাইন — গোড়ালি পর্যন্ত লম্বা, সেট-ইন লং স্লিভ ও সাধারণ গোল গলা। মকমল নিটের ওজন এমন যে এটি গায়ে লেগে না থেকে সোজা পড়ে, আর কাটার আগেই রং পাকা করা হয় বলে বারবার ধোয়ার পরেও রং থাকে।",
    },
    cat: "women",
    sub: "kolos-maxi",
    price: 5980,
    salePrice: 4900,
    sizes: ALL,
    colors: [
      "emerald-green",
      "crimson-rose",
      "midnight-navy",
      "lilac-mist",
      "blush-pink",
      "ash-grey",
      "pearl-grey",
    ],
    photo: true,
    fabric: "mokmol",
    fit: "regular",
    care: "machine",
    rating: 4.8,
    reviews: 146,
    featured: true,
    best: true,
    daysAgo: 150,
  },
  {
    id: "w02",
    slug: "noor-pleated-maxi",
    name: {
      en: "Noor Pleated Maxi",
      ar: "فستان نور المطوي",
      bn: "নূর প্লিটেড ম্যাক্সি",
    },
    short: {
      en: "Knife-pleated skirt from the waist down, in soft viscose crepe.",
      ar: "تنورة مطوية بطيّات رفيعة من الخصر إلى الأسفل، من كريب فيسكوز ناعم.",
      bn: "কোমর থেকে নিচ পর্যন্ত সরু প্লিট, নরম ভিসকস ক্রেপে।",
    },
    desc: {
      en: "Pleats are pressed from the natural waist and run the full length of the skirt, so the dress keeps its shape while walking. The bodice is unlined and the sleeves finish at the wrist with a plain cuff.",
      ar: "تُكوى الطيّات من الخصر الطبيعي وتمتد على كامل طول التنورة، فيحتفظ الفستان بهيئته أثناء الحركة. الصدر غير مبطّن والأكمام تنتهي عند المعصم بأسورة سادة.",
      bn: "প্লিট কোমর থেকে শুরু হয়ে স্কার্টের পুরো দৈর্ঘ্য জুড়ে থাকে, তাই হাঁটার সময়ও পোশাকটি আকৃতি ধরে রাখে। বডিস আনলাইনড এবং হাতা কবজিতে সাধারণ কাফে শেষ হয়।",
    },
    cat: "women",
    sub: "kolos-maxi",
    price: 6480,
    sizes: ALL,
    colors: ["midnight-navy", "emerald-green", "pearl-grey"],
    photo: true,
    fabric: "crepe",
    fit: "regular",
    care: "gentle",
    rating: 4.7,
    reviews: 92,
    featured: true,
    daysAgo: 36,
  },
  {
    id: "w03",
    slug: "zahra-everyday-maxi",
    name: {
      en: "Zahra Everyday Maxi",
      ar: "فستان زهرة اليومي",
      bn: "জাহরা এভরিডে ম্যাক্সি",
    },
    short: {
      en: "A plain maxi with side pockets, made to wear through the week.",
      ar: "فستان طويل سادة بجيوب جانبية، مصمم للاستخدام اليومي.",
      bn: "সাইড পকেটসহ সাধারণ ম্যাক্সি, সারা সপ্তাহ পরার জন্য।",
    },
    desc: {
      en: "Cut straight with a slight flare below the knee and two deep side-seam pockets. The jersey is pre-shrunk, so the length you buy is the length it stays.",
      ar: "قَصّة مستقيمة مع اتساع بسيط أسفل الركبة وجيبين عميقين في الخياطة الجانبية. الجيرسي مُعالج ضد الانكماش، فيبقى الطول كما هو.",
      bn: "সোজা কাট, হাঁটুর নিচে হালকা ঘের এবং দুটি গভীর সাইড-সিম পকেট। জার্সি প্রি-শ্রাঙ্ক, তাই যে দৈর্ঘ্য কিনবেন সেটিই থাকবে।",
    },
    cat: "women",
    sub: "kolos-maxi",
    price: 4280,
    salePrice: 3650,
    sizes: ALL,
    colors: ["ash-grey", "pearl-grey", "midnight-navy", "emerald-green"],
    photo: true,
    fabric: "jersey",
    fit: "straight",
    care: "machine",
    rating: 4.6,
    reviews: 203,
    best: true,
    daysAgo: 210,
  },
  {
    id: "w04",
    slug: "layla-wrap-maxi",
    name: {
      en: "Layla Wrap Maxi",
      ar: "فستان ليلى الملتف",
      bn: "লায়লা র‍্যাপ ম্যাক্সি",
    },
    short: {
      en: "True wrap front that ties at the waist, adjustable across sizes.",
      ar: "أمام ملتف حقيقي يُعقد عند الخصر، قابل للتعديل بين المقاسات.",
      bn: "সত্যিকারের র‍্যাপ ফ্রন্ট, কোমরে বাঁধা যায় — সাইজ অনুযায়ী সমন্বয়যোগ্য।",
    },
    desc: {
      en: "The front panels cross and tie through an inner loop, so the fit can be taken in or let out by a size either way. Hem falls to the ankle and the sleeves are three-quarter length.",
      ar: "تتقاطع الأجزاء الأمامية وتُعقد عبر حلقة داخلية، فيمكن تضييق المقاس أو توسيعه مقاساً كاملاً. الطول يصل إلى الكاحل والأكمام بطول ثلاثة أرباع.",
      bn: "সামনের প্যানেল ক্রস করে ভেতরের লুপ দিয়ে বাঁধা হয়, ফলে এক সাইজ ছোট বা বড় করে পরা যায়। হেম গোড়ালি পর্যন্ত এবং হাতা থ্রি-কোয়ার্টার।",
    },
    cat: "women",
    sub: "kolos-maxi",
    price: 6150,
    sizes: CORE,
    colors: ["crimson-rose", "midnight-navy", "lilac-mist"],
    photo: true,
    fabric: "crepe",
    fit: "wrap",
    care: "gentle",
    rating: 4.5,
    reviews: 61,
    isNew: true,
    daysAgo: 14,
  },
  {
    id: "w05",
    slug: "rania-flared-kolos",
    name: {
      en: "Rania Flared Kolos",
      ar: "كلوس رانيا الواسع",
      bn: "রানিয়া ফ্লেয়ার্ড কলস",
    },
    short: {
      en: "Panelled skirt that widens from the hip for extra movement.",
      ar: "تنورة مقسّمة تتسع من الورك لحركة أوسع.",
      bn: "প্যানেল করা স্কার্ট, কোমর থেকে চওড়া হয়ে বেশি চলাচলের সুবিধা দেয়।",
    },
    desc: {
      en: "Six panels are joined below the hip so the skirt opens out without adding bulk at the waist. Long sleeves, plain neckline, no lining.",
      ar: "تُجمع ستة أجزاء أسفل الورك لتتسع التنورة دون زيادة في محيط الخصر. أكمام طويلة وياقة سادة وبدون بطانة.",
      bn: "ছয়টি প্যানেল কোমরের নিচে জোড়া হয়, তাই কোমরে ভারী না করেই স্কার্ট ছড়িয়ে পড়ে। লম্বা হাতা, সাধারণ গলা, লাইনিং নেই।",
    },
    cat: "women",
    sub: "kolos-maxi",
    price: 5450,
    sizes: ALL,
    colors: ["emerald-green", "ash-grey", "blush-pink"],
    photo: true,
    fabric: "mokmol",
    fit: "aline",
    care: "machine",
    rating: 4.6,
    reviews: 88,
    daysAgo: 95,
  },
  {
    id: "w06",
    slug: "amira-belted-maxi",
    name: {
      en: "Amira Belted Maxi",
      ar: "فستان أميرة بحزام",
      bn: "আমিরা বেল্টেড ম্যাক্সি",
    },
    short: {
      en: "Comes with a matching fabric belt; wear it tied or loose.",
      ar: "يأتي مع حزام من القماش نفسه؛ يُلبس بعقدة أو بدونها.",
      bn: "একই কাপড়ের বেল্টসহ; বাঁধা বা খোলা — দুভাবেই পরা যায়।",
    },
    desc: {
      en: "A straight maxi with belt loops at the natural waist and a removable tie belt in the same cloth. Without the belt it hangs as a column dress.",
      ar: "فستان طويل مستقيم بحلقات حزام عند الخصر الطبيعي وحزام قابل للفصل من القماش نفسه. بدون الحزام ينسدل كفستان مستقيم.",
      bn: "সোজা ম্যাক্সি, কোমরে বেল্ট লুপ এবং একই কাপড়ের খোলা যায় এমন বেল্ট। বেল্ট ছাড়া এটি সোজা কলাম ড্রেসের মতো পড়ে।",
    },
    cat: "women",
    sub: "kolos-maxi",
    price: 5890,
    salePrice: 4990,
    sizes: CORE,
    colors: ["pearl-grey", "crimson-rose", "midnight-navy"],
    photo: true,
    fabric: "crepe",
    fit: "straight",
    care: "gentle",
    rating: 4.4,
    reviews: 74,
    daysAgo: 128,
  },

  /* ---------- Women · Abaya & Modest ---------- */
  {
    id: "w07",
    slug: "sana-open-abaya",
    name: {
      en: "Sana Open Abaya",
      ar: "عباية سناء المفتوحة",
      bn: "সানা ওপেন আবায়া",
    },
    short: {
      en: "Open-front abaya with no fastening, worn as a layer.",
      ar: "عباية مفتوحة من الأمام بدون إغلاق، تُلبس كطبقة خارجية.",
      bn: "সামনে খোলা আবায়া, কোনো বন্ধনী নেই — লেয়ার হিসেবে পরার জন্য।",
    },
    desc: {
      en: "Straight through the body with an open front and side slits to the knee. The georgette is light enough to layer over a dress in warm weather.",
      ar: "مستقيمة على الجسم بأمام مفتوح وفتحات جانبية إلى الركبة. الجورجيت خفيف بما يكفي ليُلبس فوق فستان في الجو الحار.",
      bn: "শরীর বরাবর সোজা, সামনে খোলা এবং হাঁটু পর্যন্ত সাইড স্লিট। জর্জেট যথেষ্ট হালকা, তাই গরমে পোশাকের উপরে পরা যায়।",
    },
    cat: "women",
    sub: "abaya-modest",
    price: 7200,
    sizes: ALL,
    colors: ["midnight-navy", "ash-grey", "emerald-green", "pearl-grey"],
    photo: true,
    fabric: "georgette",
    fit: "straight",
    care: "hand",
    rating: 4.9,
    reviews: 118,
    featured: true,
    best: true,
    daysAgo: 70,
  },
  {
    id: "w08",
    slug: "hafsa-closed-abaya",
    name: {
      en: "Hafsa Closed Abaya",
      ar: "عباية حفصة المغلقة",
      bn: "হাফসা ক্লোজড আবায়া",
    },
    short: {
      en: "Pull-on abaya with a closed front and concealed side zip.",
      ar: "عباية تُلبس من الأعلى بأمام مغلق وسحّاب جانبي مخفي.",
      bn: "সামনে বন্ধ আবায়া, পাশে লুকানো জিপ — মাথা দিয়ে পরার ধরন।",
    },
    desc: {
      en: "No buttons or ties on the front. A concealed zip at the left side seam opens far enough to step into, and the sleeves are set in rather than raglan.",
      ar: "بدون أزرار أو عُقد في الأمام. سحّاب مخفي في الخياطة الجانبية اليسرى يفتح بما يكفي للدخول، والأكمام مخيطة لا راغلان.",
      bn: "সামনে কোনো বোতাম বা ফিতা নেই। বাঁ পাশের সিমে লুকানো জিপ যথেষ্ট খোলে, আর হাতা র‍্যাগলান নয় — সেট-ইন।",
    },
    cat: "women",
    sub: "abaya-modest",
    price: 6750,
    salePrice: 5600,
    sizes: ALL,
    colors: ["midnight-navy", "ash-grey"],
    photo: true,
    fabric: "crepe",
    fit: "straight",
    care: "gentle",
    rating: 4.7,
    reviews: 95,
    daysAgo: 160,
  },
  {
    id: "w09",
    slug: "maryam-kimono-abaya",
    name: {
      en: "Maryam Kimono Abaya",
      ar: "عباية مريم الكيمونو",
      bn: "মারিয়াম কিমোনো আবায়া",
    },
    short: {
      en: "Wide kimono sleeves cut in one piece with the body.",
      ar: "أكمام كيمونو واسعة مقصوصة مع الجسم من قطعة واحدة.",
      bn: "চওড়া কিমোনো হাতা, শরীরের সঙ্গে এক টুকরোয় কাটা।",
    },
    desc: {
      en: "The sleeve and body are cut as one, which removes the shoulder seam and gives a soft drape from the neck. Open front, no closure.",
      ar: "يُقص الكم والجسم معاً، ما يلغي خياطة الكتف ويمنح انسدالاً ناعماً من الرقبة. أمام مفتوح بدون إغلاق.",
      bn: "হাতা ও শরীর একসঙ্গে কাটা হয়, ফলে কাঁধের সিম থাকে না এবং গলা থেকে নরমভাবে পড়ে। সামনে খোলা, কোনো বন্ধনী নেই।",
    },
    cat: "women",
    sub: "abaya-modest",
    price: 6900,
    sizes: CORE,
    colors: ["emerald-green", "crimson-rose", "midnight-navy"],
    photo: true,
    fabric: "georgette",
    fit: "relaxed",
    care: "hand",
    rating: 4.8,
    reviews: 67,
    featured: true,
    isNew: true,
    daysAgo: 9,
  },
  {
    id: "w10",
    slug: "salma-button-abaya",
    name: {
      en: "Salma Button-Front Abaya",
      ar: "عباية سلمى بأزرار أمامية",
      bn: "সালমা বাটন-ফ্রন্ট আবায়া",
    },
    short: {
      en: "Full button placket so it can be worn open or closed.",
      ar: "صف أزرار كامل ليمكن لبسها مفتوحة أو مغلقة.",
      bn: "পুরো বোতামের প্ল্যাকেট — খোলা বা বন্ধ, দুভাবেই পরা যায়।",
    },
    desc: {
      en: "Buttons run from the neck to the hem on a reinforced placket. Fastened it reads as a dress; open it works as a long layer over trousers.",
      ar: "تمتد الأزرار من الرقبة إلى الطرف على شريط مدعّم. بإغلاقها تبدو كفستان، وبفتحها تصبح طبقة طويلة فوق البنطلون.",
      bn: "গলা থেকে হেম পর্যন্ত মজবুত প্ল্যাকেটে বোতাম। বন্ধ করলে পোশাকের মতো, খোলা রাখলে প্যান্টের উপরে লম্বা লেয়ার।",
    },
    cat: "women",
    sub: "abaya-modest",
    price: 6300,
    sizes: ALL,
    colors: ["pearl-grey", "ash-grey", "midnight-navy"],
    photo: true,
    fabric: "crepe",
    fit: "regular",
    care: "gentle",
    rating: 4.5,
    reviews: 82,
    daysAgo: 112,
  },
  {
    id: "w11",
    slug: "nadia-flared-abaya",
    name: {
      en: "Nadia Flared Abaya",
      ar: "عباية نادية الواسعة",
      bn: "নাদিয়া ফ্লেয়ার্ড আবায়া",
    },
    short: {
      en: "Fitted to the shoulder, then wide to the hem.",
      ar: "ضيقة عند الكتف ثم واسعة حتى الطرف.",
      bn: "কাঁধে ফিটেড, এরপর হেম পর্যন্ত চওড়া।",
    },
    desc: {
      en: "Shaped through the shoulder and upper arm, then released into a wide hem so it moves without being heavy. Finished with a narrow bound neckline.",
      ar: "مشكّلة عند الكتف وأعلى الذراع، ثم تتسع حتى طرف واسع لتتحرك دون ثقل. تنتهي بياقة مشطوفة ضيقة.",
      bn: "কাঁধ ও হাতের উপরের অংশে আকৃতি দেওয়া, এরপর চওড়া হেমে ছেড়ে দেওয়া — ভারী না হয়েই নড়াচড়া করে। সরু বাইন্ডিং করা গলা।",
    },
    cat: "women",
    sub: "abaya-modest",
    price: 7050,
    salePrice: 5900,
    sizes: CORE,
    colors: ["midnight-navy", "emerald-green", "lilac-mist"],
    photo: true,
    fabric: "georgette",
    fit: "aline",
    care: "hand",
    rating: 4.6,
    reviews: 54,
    daysAgo: 58,
  },

  /* ---------- Women · Nightwear & Lounge ---------- */
  {
    id: "w12",
    slug: "hana-knit-night-dress",
    name: {
      en: "Hana Knit Night Dress",
      ar: "فستان نوم هنا المحبوك",
      bn: "হানা নিট নাইট ড্রেস",
    },
    short: {
      en: "Soft knit night dress with short set-in sleeves.",
      ar: "فستان نوم محبوك ناعم بأكمام قصيرة مخيطة.",
      bn: "নরম নিটের নাইট ড্রেস, ছোট সেট-ইন হাতা।",
    },
    desc: {
      en: "Loose through the body with a gathered neckline and short sleeves. The jersey is brushed on the inside, which is what makes it warm without weight.",
      ar: "واسع على الجسم بياقة مجمّعة وأكمام قصيرة. الجيرسي ممشّط من الداخل، وهو ما يمنحه الدفء دون ثقل.",
      bn: "শরীর বরাবর ঢিলা, গলায় কুঁচি এবং ছোট হাতা। জার্সির ভেতরের দিক ব্রাশ করা, তাই ভারী না হয়েও উষ্ণ।",
    },
    cat: "women",
    sub: "nightwear-lounge",
    price: 2650,
    sizes: ALL,
    colors: ["blush-pink", "lilac-mist", "pearl-grey", "ash-grey"],
    photo: true,
    fabric: "jersey",
    fit: "relaxed",
    care: "machine",
    rating: 4.7,
    reviews: 167,
    best: true,
    daysAgo: 185,
  },
  {
    id: "w13",
    slug: "rima-lounge-kaftan",
    name: {
      en: "Rima Lounge Kaftan",
      ar: "قفطان ريما المنزلي",
      bn: "রিমা লাউঞ্জ কাফতান",
    },
    short: {
      en: "Loose kaftan with wide sleeves, cut for indoors.",
      ar: "قفطان واسع بأكمام عريضة، مصمم للمنزل.",
      bn: "চওড়া হাতার ঢিলা কাফতান, ঘরে পরার জন্য।",
    },
    desc: {
      en: "One size wider than our dresses through the chest and hip, with wide sleeves and a short front slit at the neck. Long enough to cover the ankle.",
      ar: "أوسع بمقاس من فساتيننا عند الصدر والورك، بأكمام عريضة وفتحة أمامية قصيرة عند الرقبة. طويل بما يكفي لتغطية الكاحل.",
      bn: "আমাদের পোশাকের চেয়ে বুক ও কোমরে এক সাইজ চওড়া, চওড়া হাতা এবং গলায় ছোট সামনের স্লিট। গোড়ালি ঢাকার মতো লম্বা।",
    },
    cat: "women",
    sub: "nightwear-lounge",
    price: 3250,
    salePrice: 2750,
    sizes: CORE,
    colors: ["lilac-mist", "blush-pink", "emerald-green"],
    photo: true,
    fabric: "crepe",
    fit: "relaxed",
    care: "gentle",
    rating: 4.5,
    reviews: 103,
    daysAgo: 142,
  },
  {
    id: "w14",
    slug: "soraya-wrap-robe",
    name: {
      en: "Soraya Wrap Robe",
      ar: "روب ثريا الملتف",
      bn: "সোরায়া র‍্যাপ রোব",
    },
    short: {
      en: "Full-length robe with a self tie belt and patch pockets.",
      ar: "روب بطول كامل مع حزام من القماش نفسه وجيوب مخيطة.",
      bn: "ফুল-লেংথ রোব, একই কাপড়ের বেল্ট ও প্যাচ পকেটসহ।",
    },
    desc: {
      en: "Wraps across the front and ties at the waist, with two patch pockets at hip height and a loop at the neck for hanging.",
      ar: "يلتف من الأمام ويُعقد عند الخصر، مع جيبين مخيطين بمستوى الورك وحلقة عند الرقبة للتعليق.",
      bn: "সামনে র‍্যাপ করে কোমরে বাঁধা যায়, কোমরের উচ্চতায় দুটি প্যাচ পকেট এবং ঝোলানোর জন্য গলায় একটি লুপ।",
    },
    cat: "women",
    sub: "nightwear-lounge",
    price: 3850,
    sizes: CORE,
    colors: ["pearl-grey", "blush-pink", "midnight-navy"],
    photo: true,
    fabric: "jersey",
    fit: "wrap",
    care: "machine",
    rating: 4.6,
    reviews: 78,
    isNew: true,
    daysAgo: 21,
  },
  {
    id: "w15",
    slug: "dina-sleep-dress",
    name: {
      en: "Dina Sleep Dress",
      ar: "فستان نوم دينا",
      bn: "দিনা স্লিপ ড্রেস",
    },
    short: {
      en: "Sleeveless sleep dress with adjustable straps.",
      ar: "فستان نوم بدون أكمام بحمّالات قابلة للتعديل.",
      bn: "হাতাবিহীন স্লিপ ড্রেস, সমন্বয়যোগ্য স্ট্র্যাপসহ।",
    },
    desc: {
      en: "Cut on the straight grain with narrow adjustable straps and a plain hem at mid-calf. No elastic at the waist.",
      ar: "مقصوص على استقامة النسيج بحمّالات ضيقة قابلة للتعديل وطرف سادة عند منتصف الساق. بدون مطاط عند الخصر.",
      bn: "সোজা গ্রেইনে কাটা, সরু সমন্বয়যোগ্য স্ট্র্যাপ এবং হাঁটুর নিচে সাধারণ হেম। কোমরে ইলাস্টিক নেই।",
    },
    cat: "women",
    sub: "nightwear-lounge",
    price: 2250,
    salePrice: 1850,
    sizes: CORE,
    colors: ["blush-pink", "pearl-grey", "lilac-mist"],
    photo: true,
    fabric: "jersey",
    fit: "straight",
    care: "machine",
    rating: 4.3,
    reviews: 132,
    daysAgo: 175,
  },
  {
    id: "w16",
    slug: "mira-house-kaftan",
    name: {
      en: "Mira House Kaftan",
      ar: "قفطان ميرا المنزلي",
      bn: "মিরা হাউস কাফতান",
    },
    short: {
      en: "Light cotton kaftan with side pockets for around the house.",
      ar: "قفطان قطني خفيف بجيوب جانبية للاستخدام المنزلي.",
      bn: "ঘরে পরার হালকা সুতির কাফতান, সাইড পকেটসহ।",
    },
    desc: {
      en: "Plain cotton poplin, cut wide and finished with two side pockets and a short placket at the neck. Light enough for warm evenings.",
      ar: "بوبلين قطني سادة، مقصوص واسعاً مع جيبين جانبيين وشريط قصير عند الرقبة. خفيف يناسب الأمسيات الحارة.",
      bn: "সাধারণ কটন পপলিন, চওড়া কাটে — দুটি সাইড পকেট ও গলায় ছোট প্ল্যাকেট। গরম সন্ধ্যার জন্য যথেষ্ট হালকা।",
    },
    cat: "women",
    sub: "nightwear-lounge",
    price: 2950,
    sizes: ALL,
    colors: ["pearl-grey", "blush-pink", "ash-grey"],
    photo: true,
    fabric: "poplin",
    fit: "relaxed",
    care: "machine",
    rating: 4.4,
    reviews: 91,
    daysAgo: 65,
  },

  /* ---------- Women · Kurti & Tunic ---------- */
  {
    id: "w17",
    slug: "iqra-long-kurti",
    name: {
      en: "Iqra Long Kurti",
      ar: "كورتي إقرأ الطويل",
      bn: "ইকরা লং কুর্তি",
    },
    short: {
      en: "Calf-length kurti with side slits, worn over trousers.",
      ar: "كورتي بطول منتصف الساق بفتحات جانبية، يُلبس فوق البنطلون.",
      bn: "হাঁটুর নিচ পর্যন্ত কুর্তি, সাইড স্লিটসহ — প্যান্টের উপরে পরার জন্য।",
    },
    desc: {
      en: "Falls to mid-calf with slits from the hip so it layers cleanly over straight trousers. Long sleeves with a plain cuff.",
      ar: "ينزل إلى منتصف الساق بفتحات من الورك ليُلبس بانسيابية فوق بنطلون مستقيم. أكمام طويلة بأسورة سادة.",
      bn: "হাঁটুর নিচ পর্যন্ত নামে, কোমর থেকে স্লিট — সোজা প্যান্টের উপরে পরিষ্কারভাবে পরা যায়। লম্বা হাতা, সাধারণ কাফ।",
    },
    cat: "women",
    sub: "kurti-tunic",
    price: 3450,
    sizes: ALL,
    colors: ["emerald-green", "crimson-rose", "midnight-navy", "ash-grey"],
    photo: true,
    fabric: "poplin",
    fit: "straight",
    care: "machine",
    rating: 4.5,
    reviews: 121,
    featured: true,
    daysAgo: 88,
  },
  {
    id: "w18",
    slug: "tasnim-straight-kurti",
    name: {
      en: "Tasnim Straight Kurti",
      ar: "كورتي تسنيم المستقيم",
      bn: "তাসনিম স্ট্রেইট কুর্তি",
    },
    short: {
      en: "Straight cut with no shaping at the waist.",
      ar: "قَصّة مستقيمة بدون تضييق عند الخصر.",
      bn: "সোজা কাট, কোমরে কোনো আকৃতি নেই।",
    },
    desc: {
      en: "The same width from chest to hem, which keeps it easy to wear across sizes. Three-quarter sleeves and a narrow round neck.",
      ar: "بنفس العرض من الصدر إلى الطرف، ما يجعله سهل اللبس في مختلف المقاسات. أكمام بثلاثة أرباع وياقة دائرية ضيقة.",
      bn: "বুক থেকে হেম পর্যন্ত একই চওড়া, তাই বিভিন্ন সাইজে সহজে পরা যায়। থ্রি-কোয়ার্টার হাতা ও সরু গোল গলা।",
    },
    cat: "women",
    sub: "kurti-tunic",
    price: 2850,
    salePrice: 2400,
    sizes: ALL,
    colors: ["pearl-grey", "blush-pink", "lilac-mist"],
    photo: true,
    fabric: "poplin",
    fit: "straight",
    care: "machine",
    rating: 4.2,
    reviews: 143,
    daysAgo: 198,
  },
  {
    id: "w19",
    slug: "bushra-a-line-kurti",
    name: {
      en: "Bushra A-Line Kurti",
      ar: "كورتي بشرى بقَصّة A",
      bn: "বুশরা এ-লাইন কুর্তি",
    },
    short: {
      en: "Widens gradually from the chest to a full hem.",
      ar: "يتسع تدريجياً من الصدر حتى طرف واسع.",
      bn: "বুক থেকে ধীরে ধীরে চওড়া হয়ে পূর্ণ হেমে পৌঁছায়।",
    },
    desc: {
      en: "Cut on an A-line from just under the bust, which gives room through the middle without a seam at the waist. Long sleeves.",
      ar: "مقصوص بقَصّة A من أسفل الصدر مباشرة، ما يمنح مساحة في الوسط دون خياطة عند الخصر. أكمام طويلة.",
      bn: "বুকের ঠিক নিচ থেকে এ-লাইনে কাটা, ফলে কোমরে সিম ছাড়াই মাঝখানে জায়গা থাকে। লম্বা হাতা।",
    },
    cat: "women",
    sub: "kurti-tunic",
    price: 3150,
    sizes: CORE,
    colors: ["crimson-rose", "emerald-green", "pearl-grey"],
    photo: true,
    fabric: "crepe",
    fit: "aline",
    care: "gentle",
    rating: 4.4,
    reviews: 69,
    daysAgo: 48,
  },
  {
    id: "w20",
    slug: "samira-embroidered-kurti",
    name: {
      en: "Samira Embroidered Kurti",
      ar: "كورتي سميرة المطرّز",
      bn: "সামিরা এমব্রয়ডারড কুর্তি",
    },
    short: {
      en: "Tone-on-tone embroidery across the yoke.",
      ar: "تطريز بلون القماش نفسه على أعلى الصدر.",
      bn: "ইয়োক জুড়ে একই রঙের সুতোর এমব্রয়ডারি।",
    },
    desc: {
      en: "The yoke is embroidered in thread the same shade as the cloth, so the pattern shows as texture rather than colour. Everything else is left plain.",
      ar: "يُطرَّز أعلى الصدر بخيط بنفس درجة لون القماش، فتظهر النقشة كملمس لا كلون. وما عدا ذلك يُترك سادة.",
      bn: "ইয়োকে কাপড়ের মতো একই শেডের সুতোয় এমব্রয়ডারি, তাই নকশাটি রং নয় — টেক্সচার হিসেবে দেখা যায়। বাকি অংশ সাধারণ।",
    },
    cat: "women",
    sub: "kurti-tunic",
    price: 3980,
    sizes: CORE,
    colors: ["lilac-mist", "blush-pink", "emerald-green"],
    photo: true,
    fabric: "crepe",
    fit: "regular",
    care: "hand",
    rating: 4.7,
    reviews: 57,
    isNew: true,
    featured: true,
    daysAgo: 6,
  },

  /* ---------- Men · Panjabi ---------- */
  {
    id: "m01",
    slug: "arif-cotton-panjabi",
    name: {
      en: "Arif Cotton Panjabi",
      ar: "بنجابي عارف القطني",
      bn: "আরিফ কটন পাঞ্জাবি",
    },
    short: {
      en: "Plain cotton panjabi with a short placket and side slits.",
      ar: "بنجابي قطني سادة بشريط أمامي قصير وفتحات جانبية.",
      bn: "সাধারণ সুতির পাঞ্জাবি, ছোট প্ল্যাকেট ও সাইড স্লিটসহ।",
    },
    desc: {
      en: "Everyday panjabi in cotton poplin, cut straight with slits at the side seam and a four-button placket. Ends just above the knee.",
      ar: "بنجابي يومي من البوبلين القطني، بقَصّة مستقيمة وفتحات في الخياطة الجانبية وشريط بأربعة أزرار. ينتهي فوق الركبة قليلاً.",
      bn: "কটন পপলিনে দৈনন্দিন পাঞ্জাবি, সোজা কাট, সাইড সিমে স্লিট ও চার বোতামের প্ল্যাকেট। হাঁটুর ঠিক উপরে শেষ।",
    },
    cat: "men",
    sub: "panjabi",
    price: 3280,
    sizes: MENS,
    colors: ["white", "navy", "sand", "charcoal"],
    photo: false,
    fabric: "poplin",
    fit: "regular",
    care: "machine",
    rating: 4.5,
    reviews: 112,
    best: true,
    daysAgo: 134,
  },
  {
    id: "m02",
    slug: "rakib-festive-panjabi",
    name: {
      en: "Rakib Festive Panjabi",
      ar: "بنجابي رقيب للمناسبات",
      bn: "রাকিব ফেস্টিভ পাঞ্জাবি",
    },
    short: {
      en: "Linen-blend panjabi with a tone-on-tone collar stand.",
      ar: "بنجابي من خلطة كتان بقبّة بلون القماش نفسه.",
      bn: "লিনেন মিশ্রণের পাঞ্জাবি, একই রঙের কলার স্ট্যান্ডসহ।",
    },
    desc: {
      en: "Cut slightly longer than our everyday panjabi, in a linen blend that creases softly. The collar stand and placket are topstitched in matching thread.",
      ar: "أطول قليلاً من البنجابي اليومي، من خلطة كتان تتجعّد بلطف. القبّة والشريط الأمامي مخيطان بخيط مطابق.",
      bn: "আমাদের দৈনন্দিন পাঞ্জাবির চেয়ে কিছুটা লম্বা, লিনেন মিশ্রণে — যা নরমভাবে ভাঁজ পড়ে। কলার স্ট্যান্ড ও প্ল্যাকেটে মিলিয়ে টপস্টিচ।",
    },
    cat: "men",
    sub: "panjabi",
    price: 4650,
    salePrice: 3900,
    sizes: MENS,
    colors: ["sand", "olive", "white"],
    photo: false,
    fabric: "linen",
    fit: "regular",
    care: "gentle",
    rating: 4.6,
    reviews: 74,
    featured: true,
    daysAgo: 42,
  },
  {
    id: "m03",
    slug: "imran-slim-panjabi",
    name: {
      en: "Imran Slim Panjabi",
      ar: "بنجابي عمران الضيق",
      bn: "ইমরান স্লিম পাঞ্জাবি",
    },
    short: {
      en: "Narrower through the chest and sleeve than our regular cut.",
      ar: "أضيق عند الصدر والكم من قَصّتنا المعتادة.",
      bn: "আমাদের রেগুলার কাটের চেয়ে বুক ও হাতায় সরু।",
    },
    desc: {
      en: "Taken in at the chest, waist and sleeve for a closer line. If you are between sizes in this style, take the larger one.",
      ar: "مضيّق عند الصدر والخصر والكم لمظهر أقرب للجسم. إذا كنت بين مقاسين في هذا التصميم، اختر الأكبر.",
      bn: "বুক, কোমর ও হাতায় সরু করা — শরীরের কাছাকাছি লাইনের জন্য। এই ডিজাইনে দুই সাইজের মাঝে থাকলে বড়টি নিন।",
    },
    cat: "men",
    sub: "panjabi",
    price: 3850,
    sizes: MENS,
    colors: ["charcoal", "navy", "black"],
    photo: false,
    fabric: "twill",
    fit: "slim",
    care: "machine",
    rating: 4.3,
    reviews: 58,
    daysAgo: 102,
  },

  /* ---------- Men · Shirts ---------- */
  {
    id: "m04",
    slug: "nabil-oxford-shirt",
    name: {
      en: "Nabil Oxford Shirt",
      ar: "قميص نبيل أوكسفورد",
      bn: "নাবিল অক্সফোর্ড শার্ট",
    },
    short: {
      en: "Button-down oxford shirt with a single chest pocket.",
      ar: "قميص أوكسفورد بياقة مزرّرة وجيب صدر واحد.",
      bn: "বাটন-ডাউন অক্সফোর্ড শার্ট, একটি বুক পকেটসহ।",
    },
    desc: {
      en: "Woven oxford cotton with a button-down collar, one patch pocket and a curved hem that stays tucked. Softens with washing.",
      ar: "قطن أوكسفورد منسوج بياقة مزرّرة وجيب مخيط واحد وطرف منحني يبقى داخل البنطلون. يصبح أنعم مع الغسل.",
      bn: "বোনা অক্সফোর্ড কটন, বাটন-ডাউন কলার, একটি প্যাচ পকেট ও বাঁকা হেম যা গুঁজে রাখলে থাকে। ধোয়ার সঙ্গে নরম হয়।",
    },
    cat: "men",
    sub: "shirts",
    price: 2950,
    sizes: MENS,
    colors: ["white", "navy", "sand"],
    photo: false,
    fabric: "oxford",
    fit: "regular",
    care: "machine",
    rating: 4.6,
    reviews: 136,
    best: true,
    featured: true,
    daysAgo: 120,
  },
  {
    id: "m05",
    slug: "sadi-linen-shirt",
    name: {
      en: "Sadi Linen Shirt",
      ar: "قميص سعدي الكتاني",
      bn: "সাদি লিনেন শার্ট",
    },
    short: {
      en: "Open-weave linen blend for hot weather.",
      ar: "خلطة كتان بنسيج مفتوح تناسب الجو الحار.",
      bn: "গরম আবহাওয়ার জন্য খোলা বুননের লিনেন মিশ্রণ।",
    },
    desc: {
      en: "A loose weave that lets air through, with a camp collar and no chest pocket. Expect it to crease — that is how the cloth behaves.",
      ar: "نسيج فضفاض يسمح بمرور الهواء، بياقة مفتوحة وبدون جيب صدر. من الطبيعي أن يتجعّد، فهذه طبيعة القماش.",
      bn: "খোলা বুনন বাতাস চলতে দেয়, ক্যাম্প কলার এবং বুক পকেট নেই। ভাঁজ পড়বে — এই কাপড়ের স্বভাবই তাই।",
    },
    cat: "men",
    sub: "shirts",
    price: 3450,
    salePrice: 2890,
    sizes: MENS,
    colors: ["white", "olive", "sand"],
    photo: false,
    fabric: "linen",
    fit: "relaxed",
    care: "gentle",
    rating: 4.4,
    reviews: 87,
    isNew: true,
    daysAgo: 17,
  },
  {
    id: "m06",
    slug: "tanvir-twill-shirt",
    name: {
      en: "Tanvir Twill Shirt",
      ar: "قميص تنوير التويل",
      bn: "তানভীর টুইল শার্ট",
    },
    short: {
      en: "Brushed twill shirt with a plain point collar.",
      ar: "قميص تويل ممشّط بياقة مدبّبة سادة.",
      bn: "ব্রাশড টুইল শার্ট, সাধারণ পয়েন্ট কলারসহ।",
    },
    desc: {
      en: "Heavier than a poplin shirt and brushed on the face, so it holds a press well. Single-button cuffs and a plain front with no pocket.",
      ar: "أثقل من قميص البوبلين وممشّط من الوجه، فيحتفظ بالكي جيداً. أسورة بزر واحد وأمام سادة بدون جيب.",
      bn: "পপলিন শার্টের চেয়ে ভারী এবং সামনের দিক ব্রাশ করা, তাই আয়রন ভালো ধরে রাখে। এক বোতামের কাফ ও পকেটবিহীন সাধারণ সামনের দিক।",
    },
    cat: "men",
    sub: "shirts",
    price: 3150,
    sizes: MENS,
    colors: ["charcoal", "navy", "olive"],
    photo: false,
    fabric: "twill",
    fit: "regular",
    care: "machine",
    rating: 4.2,
    reviews: 64,
    daysAgo: 156,
  },

  /* ---------- Men · Loungewear ---------- */
  {
    id: "m07",
    slug: "zayan-lounge-set",
    name: {
      en: "Zayan Lounge Set",
      ar: "طقم زيان المنزلي",
      bn: "জায়ান লাউঞ্জ সেট",
    },
    short: {
      en: "Two-piece jersey set: short-sleeve top and drawstring trousers.",
      ar: "طقم جيرسي من قطعتين: قميص بأكمام قصيرة وبنطلون برباط.",
      bn: "দুই পিসের জার্সি সেট: ছোট হাতা টপ ও ড্রস্ট্রিং প্যান্ট।",
    },
    desc: {
      en: "Sold as a set. The top is cut straight with short sleeves; the trousers have an elastic waist with a flat drawstring and two side pockets.",
      ar: "يُباع كطقم. القميص بقَصّة مستقيمة وأكمام قصيرة، والبنطلون بخصر مطاطي ورباط مسطح وجيبين جانبيين.",
      bn: "সেট হিসেবে বিক্রি হয়। টপ সোজা কাটে ছোট হাতার; প্যান্টে ইলাস্টিক কোমর, চ্যাপ্টা ড্রস্ট্রিং ও দুটি সাইড পকেট।",
    },
    cat: "men",
    sub: "loungewear",
    price: 3650,
    sizes: MENS,
    colors: ["charcoal", "navy", "olive"],
    photo: false,
    fabric: "jersey",
    fit: "relaxed",
    care: "machine",
    rating: 4.5,
    reviews: 98,
    daysAgo: 76,
  },
  {
    id: "m08",
    slug: "faisal-jersey-pyjama",
    name: {
      en: "Faisal Jersey Pyjama",
      ar: "بيجامة فيصل الجيرسي",
      bn: "ফয়সাল জার্সি পায়জামা",
    },
    short: {
      en: "Jersey pyjama trousers with an elastic drawstring waist.",
      ar: "بنطلون بيجامة من الجيرسي بخصر مطاطي ورباط.",
      bn: "জার্সি পায়জামা, ইলাস্টিক ড্রস্ট্রিং কোমরসহ।",
    },
    desc: {
      en: "Straight-leg pyjama trousers in cotton jersey, with a wide elastic waistband, a flat drawstring and two side pockets. Sold on their own.",
      ar: "بنطلون بيجامة مستقيم الساق من الجيرسي القطني، بحزام مطاطي عريض ورباط مسطح وجيبين جانبيين. يُباع منفرداً.",
      bn: "কটন জার্সিতে স্ট্রেইট-লেগ পায়জামা, চওড়া ইলাস্টিক ওয়েস্টব্যান্ড, চ্যাপ্টা ড্রস্ট্রিং ও দুটি সাইড পকেট। আলাদাভাবে বিক্রি হয়।",
    },
    cat: "men",
    sub: "loungewear",
    price: 1950,
    salePrice: 1650,
    sizes: MENS,
    colors: ["charcoal", "navy", "black"],
    photo: false,
    fabric: "jersey",
    fit: "straight",
    care: "machine",
    rating: 4.3,
    reviews: 121,
    daysAgo: 168,
  },
];

/* Deterministic per-variant stock so server and client renders agree. */
function seededStock(key: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return 2 + (hash % 23);
}

/* Combinations held at zero so out-of-stock handling is exercised. */
const SOLD_OUT = new Set([
  "w01:3XL:crimson-rose",
  "w01:S:blush-pink",
  "w07:XS:ash-grey",
  "w12:S:lilac-mist",
  "m01:2XL:sand",
  "m04:S:navy",
]);

const BASE_DATE = Date.UTC(2026, 11, 12);

function buildProduct(seed: Seed): Product {
  const colors: ProductColor[] = seed.colors.map((slug, index) => {
    const def = COLOR_BOOK[slug];
    return {
      slug,
      name: def.name,
      hex: def.hex,
      shadeHex: def.shadeHex,
      family: def.family,
      imageIndex: seed.photo ? index : 0,
    };
  });

  const images = seed.photo
    ? seed.colors.map((slug) => PHOTO[slug])
    : [PLACEHOLDER_IMAGE];

  const sku = `LF-${seed.cat === "women" ? "W" : "M"}${seed.id.slice(1)}`;

  const variants: ProductVariant[] = [];
  seed.sizes.forEach((size) => {
    seed.colors.forEach((colorSlug) => {
      const key = `${seed.id}:${size}:${colorSlug}`;
      variants.push({
        sku: `${sku}-${size}-${colorSlug.toUpperCase().replace(/-/g, "")}`,
        size,
        colorSlug,
        stock: SOLD_OUT.has(key) ? 0 : seededStock(key),
      });
    });
  });

  return {
    id: seed.id,
    slug: seed.slug,
    sku,
    name: seed.name,
    shortDescription: seed.short,
    description: seed.desc,
    categorySlug: seed.cat,
    subcategorySlug: seed.sub,
    images,
    price: seed.price,
    salePrice: seed.salePrice,
    sizes: seed.sizes,
    colors,
    variants,
    fabric: FABRIC[seed.fabric],
    fit: FIT[seed.fit],
    care: CARE[seed.care],
    rating: seed.rating,
    reviewCount: seed.reviews,
    isFeatured: !!seed.featured,
    isNewArrival: !!seed.isNew,
    isBestSeller: !!seed.best,
    createdAt: new Date(BASE_DATE - seed.daysAgo * 86400000).toISOString(),
  };
}

export const products: Product[] = seeds.map(buildProduct);

export const allColors: ProductColor[] = Object.keys(COLOR_BOOK).map((slug) => ({
  slug,
  name: COLOR_BOOK[slug].name,
  hex: COLOR_BOOK[slug].hex,
  shadeHex: COLOR_BOOK[slug].shadeHex,
  family: COLOR_BOOK[slug].family,
  imageIndex: 0,
}));

export function priceBounds(): { min: number; max: number } {
  const values = products.map((p) => p.salePrice ?? p.price);
  return {
    min: Math.floor(Math.min(...values) / 100) * 100,
    max: Math.ceil(Math.max(...values) / 100) * 100,
  };
}
