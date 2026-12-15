import type { LegalDocument } from "@/types";

/*
 * Policy pages. The headings are translated so the page reads correctly in
 * every language; the body paragraphs are placeholder text, to be replaced
 * with the real wording from the admin area.
 *
 * To put a page under editorial control, replace the `body` arrays with the
 * copy the admin supplies for each language. Nothing else needs to change:
 * the route, metadata and navigation entries are driven by `slug` and `title`.
 */

const LOREM = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
  "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.",
];

/*
 * The same placeholder whatever the language, until the admin supplies copy.
 * Only the three written languages are listed: Urdu and Hindi fall back to the
 * English entry, which is the same lorem ipsum, so listing them would repeat
 * the same string twice more for nothing.
 */
const placeholder = (...indexes: number[]) =>
  indexes.map((i) => ({ en: LOREM[i], ar: LOREM[i], bn: LOREM[i] }));

/** Every policy page shares this date until the admin publishes a revision. */
const UPDATED_AT = "2026-12-01T00:00:00.000Z";

export const legalDocuments: LegalDocument[] = [
  {
    slug: "privacy-policy",
    title: {
      en: "Privacy Policy",
      ar: "سياسة الخصوصية",
      bn: "গোপনীয়তা নীতি",
    },
    intro: {
      en: "How we collect, use and protect the information you share with us.",
      ar: "كيف نجمع المعلومات التي تشاركها معنا ونستخدمها ونحميها.",
      bn: "আপনি আমাদের সঙ্গে যে তথ্য ভাগ করেন তা আমরা কীভাবে সংগ্রহ, ব্যবহার ও সুরক্ষিত রাখি।",
    },
    sections: [
      {
        heading: {
          en: "Information we collect",
          ar: "المعلومات التي نجمعها",
          bn: "আমরা যে তথ্য সংগ্রহ করি",
        },
        body: placeholder(0, 1),
      },
      {
        heading: {
          en: "How we use your information",
          ar: "كيف نستخدم معلوماتك",
          bn: "আপনার তথ্য আমরা কীভাবে ব্যবহার করি",
        },
        body: placeholder(2),
      },
      {
        heading: {
          en: "Cookies and tracking",
          ar: "ملفات تعريف الارتباط والتتبع",
          bn: "কুকি ও ট্র্যাকিং",
        },
        body: placeholder(3),
      },
      {
        heading: {
          en: "Your rights",
          ar: "حقوقك",
          bn: "আপনার অধিকার",
        },
        body: placeholder(0),
      },
    ],
    updatedAt: UPDATED_AT,
  },

  {
    slug: "terms-conditions",
    title: {
      en: "Terms & Conditions",
      ar: "الشروط والأحكام",
      bn: "শর্তাবলি",
    },
    intro: {
      en: "The terms that apply when you browse or buy from this store.",
      ar: "الشروط التي تُطبَّق عند تصفح هذا المتجر أو الشراء منه.",
      bn: "এই দোকানে ব্রাউজ বা কেনাকাটা করার সময় প্রযোজ্য শর্তাবলি।",
    },
    sections: [
      {
        heading: {
          en: "Using this website",
          ar: "استخدام هذا الموقع",
          bn: "এই ওয়েবসাইট ব্যবহার",
        },
        body: placeholder(1, 2),
      },
      {
        heading: {
          en: "Orders and pricing",
          ar: "الطلبات والأسعار",
          bn: "অর্ডার ও মূল্য",
        },
        body: placeholder(3),
      },
      {
        heading: {
          en: "Intellectual property",
          ar: "الملكية الفكرية",
          bn: "মেধাস্বত্ব",
        },
        body: placeholder(0),
      },
      {
        heading: {
          en: "Limitation of liability",
          ar: "حدود المسؤولية",
          bn: "দায়ের সীমা",
        },
        body: placeholder(1),
      },
    ],
    updatedAt: UPDATED_AT,
  },

  {
    slug: "return-exchange-policy",
    title: {
      en: "Return & Exchange Policy",
      ar: "سياسة الإرجاع والاستبدال",
      bn: "ফেরত ও বিনিময় নীতি",
    },
    intro: {
      en: "When an item can be returned or exchanged, and how to arrange it.",
      ar: "متى يمكن إرجاع قطعة أو استبدالها، وكيفية ترتيب ذلك.",
      bn: "কখন পণ্য ফেরত বা বিনিময় করা যায়, এবং তা কীভাবে ব্যবস্থা করবেন।",
    },
    sections: [
      {
        heading: {
          en: "Return window",
          ar: "مدة الإرجاع",
          bn: "ফেরতের সময়সীমা",
        },
        body: placeholder(2, 3),
      },
      {
        heading: {
          en: "Condition of returned items",
          ar: "حالة القطع المرتجعة",
          bn: "ফেরত পণ্যের অবস্থা",
        },
        body: placeholder(0),
      },
      {
        heading: {
          en: "Exchanges",
          ar: "الاستبدال",
          bn: "বিনিময়",
        },
        body: placeholder(1),
      },
      {
        heading: {
          en: "Refunds",
          ar: "المبالغ المستردة",
          bn: "অর্থ ফেরত",
        },
        body: placeholder(2),
      },
    ],
    updatedAt: UPDATED_AT,
  },

  {
    slug: "shipping-delivery-policy",
    title: {
      en: "Shipping & Delivery Policy",
      ar: "سياسة الشحن والتوصيل",
      bn: "শিপিং ও ডেলিভারি নীতি",
    },
    intro: {
      en: "Where we deliver, how long it takes and what it costs.",
      ar: "إلى أين نوصّل، وكم يستغرق التوصيل، وكم يكلّف.",
      bn: "আমরা কোথায় ডেলিভারি দিই, কত সময় লাগে এবং খরচ কত।",
    },
    sections: [
      {
        heading: {
          en: "Delivery areas",
          ar: "مناطق التوصيل",
          bn: "ডেলিভারি এলাকা",
        },
        body: placeholder(3, 0),
      },
      {
        heading: {
          en: "Processing and dispatch",
          ar: "التجهيز والشحن",
          bn: "প্রস্তুতি ও পাঠানো",
        },
        body: placeholder(1),
      },
      {
        heading: {
          en: "Delivery charges",
          ar: "رسوم التوصيل",
          bn: "ডেলিভারি চার্জ",
        },
        body: placeholder(2),
      },
      {
        heading: {
          en: "Tracking your order",
          ar: "تتبع طلبك",
          bn: "অর্ডার ট্র্যাক করা",
        },
        body: placeholder(3),
      },
    ],
    updatedAt: UPDATED_AT,
  },
];

export const getLegalDocument = (slug: string): LegalDocument | undefined =>
  legalDocuments.find((d) => d.slug === slug);

export const legalSlugs = legalDocuments.map((d) => d.slug);
