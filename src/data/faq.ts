import type { Localized } from "@/i18n/config";
import type { FaqEntry, FaqGroup } from "@/types";

/*
 * Frequently asked questions, grouped for the accordion on the FAQ page.
 * Answers describe how this storefront actually behaves, so they stay true as
 * long as the delivery fees and coupon rules in lib/services/orders.ts do.
 */

export const faqGroups: { id: FaqGroup; label: Localized }[] = [
  {
    id: "orders",
    label: { en: "Ordering", ar: "الطلب", bn: "অর্ডার", ur: "آرڈر", hi: "ऑर्डर" },
  },
  {
    id: "delivery",
    label: { en: "Delivery", ar: "التوصيل", bn: "ডেলিভারি", ur: "ترسیل", hi: "डिलीवरी" },
  },
  {
    id: "returns",
    label: { en: "Returns", ar: "الإرجاع", bn: "ফেরত", ur: "واپسی", hi: "वापसी" },
  },
  {
    id: "products",
    label: {
      en: "Products & sizing",
      ar: "المنتجات والمقاسات",
      bn: "পণ্য ও মাপ",
      ur: "مصنوعات اور سائز",
      hi: "उत्पाद और साइज़",
    },
  },
  {
    id: "account",
    label: {
      en: "Your account",
      ar: "حسابك",
      bn: "আপনার অ্যাকাউন্ট",
      ur: "آپ کا اکاؤنٹ",
      hi: "आपका खाता",
    },
  },
];

export const faqEntries: FaqEntry[] = [
  /* ---------- Ordering ---------- */
  {
    id: "place-order",
    group: "orders",
    question: {
      en: "How do I place an order?",
      ar: "كيف أقوم بتقديم طلب؟",
      bn: "আমি কীভাবে অর্ডার করব?",
    },
    answer: {
      en: "Choose a size and colour on the product page, add the item to your bag, then open the bag and continue to checkout. You can order with or without an account.",
      ar: "اختر المقاس واللون في صفحة المنتج، وأضف القطعة إلى الحقيبة، ثم افتح الحقيبة وتابع إلى الدفع. يمكنك الطلب بحساب أو بدونه.",
      bn: "পণ্যের পাতায় মাপ ও রং বেছে নিন, ব্যাগে যোগ করুন, তারপর ব্যাগ খুলে চেকআউটে যান। অ্যাকাউন্ট ছাড়াও অর্ডার করতে পারেন।",
    },
  },
  {
    id: "payment-methods",
    group: "orders",
    question: {
      en: "Which payment methods can I use?",
      ar: "ما طرق الدفع المتاحة؟",
      bn: "কোন পেমেন্ট পদ্ধতি ব্যবহার করতে পারি?",
    },
    answer: {
      en: "Cash on delivery, and card payment at checkout. Card payment is shown as a demonstration option on this site and no gateway is connected to it.",
      ar: "الدفع عند الاستلام، والدفع بالبطاقة عند إتمام الطلب. خيار البطاقة معروض للعرض التوضيحي فقط ولا توجد بوابة دفع متصلة به.",
      bn: "ক্যাশ অন ডেলিভারি এবং চেকআউটে কার্ড পেমেন্ট। এই সাইটে কার্ড পেমেন্ট কেবল প্রদর্শনীর জন্য দেখানো হয় এবং কোনো গেটওয়ে যুক্ত নেই।",
    },
  },
  {
    id: "coupon",
    group: "orders",
    question: {
      en: "How do I use a discount code?",
      ar: "كيف أستخدم رمز الخصم؟",
      bn: "ডিসকাউন্ট কোড কীভাবে ব্যবহার করব?",
    },
    answer: {
      en: "Enter the code in the bag or at checkout and apply it. Some codes need a minimum order value, and only one code applies per order.",
      ar: "أدخل الرمز في الحقيبة أو عند الدفع ثم فعّله. بعض الرموز تتطلب حدًا أدنى لقيمة الطلب، ويُطبَّق رمز واحد لكل طلب.",
      bn: "ব্যাগে বা চেকআউটে কোডটি লিখে প্রয়োগ করুন। কিছু কোডে ন্যূনতম অর্ডার মূল্য লাগে, এবং প্রতি অর্ডারে একটি কোডই প্রযোজ্য।",
    },
  },
  {
    id: "cancel-order",
    group: "orders",
    question: {
      en: "Can I change or cancel an order?",
      ar: "هل يمكنني تعديل الطلب أو إلغاؤه؟",
      bn: "অর্ডার পরিবর্তন বা বাতিল করা যায়?",
    },
    answer: {
      en: "Contact us as soon as possible with your order number. Once an order has been packed and handed to the courier it can no longer be changed.",
      ar: "تواصل معنا في أقرب وقت مع رقم طلبك. بعد تجهيز الطلب وتسليمه لمندوب الشحن لا يمكن تعديله.",
      bn: "যত দ্রুত সম্ভব আপনার অর্ডার নম্বর নিয়ে যোগাযোগ করুন। অর্ডার প্যাক হয়ে কুরিয়ারে চলে গেলে আর পরিবর্তন করা যায় না।",
    },
  },

  /* ---------- Delivery ---------- */
  {
    id: "delivery-time",
    group: "delivery",
    question: {
      en: "How long does delivery take?",
      ar: "كم يستغرق التوصيل؟",
      bn: "ডেলিভারিতে কত সময় লাগে?",
    },
    answer: {
      en: "Standard delivery takes three to five working days. Express delivery takes one to two working days.",
      ar: "التوصيل العادي يستغرق من ثلاثة إلى خمسة أيام عمل. التوصيل السريع يستغرق يومًا إلى يومين عمل.",
      bn: "স্ট্যান্ডার্ড ডেলিভারিতে তিন থেকে পাঁচ কর্মদিবস লাগে। এক্সপ্রেস ডেলিভারিতে এক থেকে দুই কর্মদিবস।",
    },
  },
  {
    id: "delivery-cost",
    group: "delivery",
    question: {
      en: "What does delivery cost?",
      ar: "كم تكلفة التوصيل؟",
      bn: "ডেলিভারি খরচ কত?",
    },
    answer: {
      en: "Standard delivery is charged at a flat rate and is free once your order passes the free-delivery threshold shown in your bag. Express delivery is always charged.",
      ar: "يُحتسب التوصيل العادي برسوم ثابتة ويصبح مجانيًا عند تجاوز الطلب حد التوصيل المجاني الظاهر في الحقيبة. أما التوصيل السريع فيُحتسب دائمًا.",
      bn: "স্ট্যান্ডার্ড ডেলিভারিতে নির্দিষ্ট চার্জ লাগে এবং ব্যাগে দেখানো ফ্রি-ডেলিভারি সীমা পেরোলে তা বিনামূল্যে হয়। এক্সপ্রেস ডেলিভারিতে সবসময় চার্জ প্রযোজ্য।",
    },
  },
  {
    id: "delivery-countries",
    group: "delivery",
    question: {
      en: "Where do you deliver?",
      ar: "إلى أين توصّلون؟",
      bn: "আপনারা কোথায় ডেলিভারি দেন?",
    },
    answer: {
      en: "Across the Gulf and to Bangladesh. The full list of countries appears in the address step at checkout.",
      ar: "إلى دول الخليج وإلى بنغلاديش. تظهر قائمة الدول كاملة في خطوة العنوان عند الدفع.",
      bn: "উপসাগরীয় দেশগুলোতে এবং বাংলাদেশে। দেশের সম্পূর্ণ তালিকা চেকআউটের ঠিকানা ধাপে দেখা যায়।",
    },
  },
  {
    id: "track-order",
    group: "delivery",
    question: {
      en: "How do I track my order?",
      ar: "كيف أتتبع طلبي؟",
      bn: "অর্ডার কীভাবে ট্র্যাক করব?",
    },
    answer: {
      en: "Sign in and open My Orders. Each order shows its current stage, from placed through to delivered.",
      ar: "سجّل الدخول وافتح طلباتي. يعرض كل طلب مرحلته الحالية، من التقديم حتى التسليم.",
      bn: "সাইন ইন করে আমার অর্ডার খুলুন। প্রতিটি অর্ডারে বর্তমান ধাপ দেখানো হয়, অর্ডার করা থেকে ডেলিভারি পর্যন্ত।",
    },
  },

  /* ---------- Returns ---------- */
  {
    id: "return-how",
    group: "returns",
    question: {
      en: "How do I return an item?",
      ar: "كيف أرجع قطعة؟",
      bn: "পণ্য কীভাবে ফেরত দেব?",
    },
    answer: {
      en: "Contact us with your order number and tell us which item you would like to return. Full conditions are set out in the Return & Exchange Policy.",
      ar: "تواصل معنا مع رقم طلبك وأخبرنا بالقطعة التي ترغب في إرجاعها. الشروط الكاملة موضحة في سياسة الإرجاع والاستبدال.",
      bn: "আপনার অর্ডার নম্বর নিয়ে যোগাযোগ করুন এবং কোন পণ্য ফেরত দিতে চান জানান। সম্পূর্ণ শর্ত ফেরত ও বিনিময় নীতিতে দেওয়া আছে।",
    },
  },
  {
    id: "exchange-size",
    group: "returns",
    question: {
      en: "Can I exchange an item for another size?",
      ar: "هل يمكنني استبدال قطعة بمقاس آخر؟",
      bn: "অন্য মাপের জন্য বিনিময় করা যায়?",
    },
    answer: {
      en: "Yes, where the size you want is in stock. If it is not, we will arrange a return instead.",
      ar: "نعم، إذا كان المقاس المطلوب متوفرًا. وإذا لم يكن متوفرًا، فسنرتّب عملية إرجاع بدلًا من ذلك.",
      bn: "হ্যাঁ, যদি কাঙ্ক্ষিত মাপটি স্টকে থাকে। না থাকলে আমরা বদলে ফেরতের ব্যবস্থা করব।",
    },
  },

  /* ---------- Products & sizing ---------- */
  {
    id: "size-choice",
    group: "products",
    question: {
      en: "How do I choose the right size?",
      ar: "كيف أختار المقاس المناسب؟",
      bn: "সঠিক মাপ কীভাবে বাছব?",
    },
    answer: {
      en: "Each product page lists its fit and fabric under Information. Fits run from XS to 3XL, and a relaxed fit allows more room than a straight one.",
      ar: "تعرض كل صفحة منتج القَصّة والقماش ضمن قسم المعلومات. تتوفر المقاسات من XS إلى 3XL، والقَصّة الواسعة تمنح مساحة أكبر من المستقيمة.",
      bn: "প্রতিটি পণ্যের পাতায় তথ্য অংশে ফিট ও কাপড় দেওয়া থাকে। মাপ XS থেকে 3XL পর্যন্ত, এবং রিল্যাক্সড ফিটে স্ট্রেইট ফিটের চেয়ে বেশি জায়গা থাকে।",
    },
  },
  {
    id: "out-of-stock",
    group: "products",
    question: {
      en: "An item I want is out of stock. What now?",
      ar: "القطعة التي أريدها غير متوفرة. ماذا أفعل؟",
      bn: "আমার পছন্দের পণ্য স্টকে নেই। এখন কী করব?",
    },
    answer: {
      en: "Add it to your wishlist and try another colour of the same style, which is often available in the size you need.",
      ar: "أضفها إلى قائمة الرغبات وجرّب لونًا آخر من التصميم نفسه، فغالبًا ما يكون متوفرًا بالمقاس الذي تحتاجه.",
      bn: "এটি উইশলিস্টে যোগ করুন এবং একই ডিজাইনের অন্য রং দেখুন — প্রায়ই আপনার মাপে সেটি পাওয়া যায়।",
    },
  },
  {
    id: "care",
    group: "products",
    question: {
      en: "How should I care for my garment?",
      ar: "كيف أعتني بالقطعة؟",
      bn: "পোশাকের যত্ন কীভাবে নেব?",
    },
    answer: {
      en: "Care instructions appear under Information on every product page, and on the label sewn into the garment.",
      ar: "تعليمات العناية موجودة ضمن قسم المعلومات في كل صفحة منتج، وعلى الملصق المخيط داخل القطعة.",
      bn: "যত্নের নির্দেশনা প্রতিটি পণ্যের পাতার তথ্য অংশে এবং পোশাকে সেলাই করা লেবেলে দেওয়া আছে।",
    },
  },

  /* ---------- Account ---------- */
  {
    id: "need-account",
    group: "account",
    question: {
      en: "Do I need an account to order?",
      ar: "هل أحتاج إلى حساب لتقديم طلب؟",
      bn: "অর্ডার করতে অ্যাকাউন্ট লাগে?",
    },
    answer: {
      en: "No. An account simply keeps your order history and saved addresses together for next time.",
      ar: "لا. الحساب يحفظ سجل طلباتك وعناوينك المحفوظة في مكان واحد للمرة القادمة فحسب.",
      bn: "না। অ্যাকাউন্ট শুধু আপনার অর্ডারের ইতিহাস ও সংরক্ষিত ঠিকানা পরেরবারের জন্য একসঙ্গে রাখে।",
    },
  },
  {
    id: "forgot-password",
    group: "account",
    question: {
      en: "I have forgotten my password.",
      ar: "لقد نسيت كلمة المرور.",
      bn: "আমি পাসওয়ার্ড ভুলে গেছি।",
    },
    answer: {
      en: "Use the Forgot password link on the sign-in page and set a new one against your email address.",
      ar: "استخدم رابط نسيت كلمة المرور في صفحة تسجيل الدخول وعيّن كلمة جديدة لبريدك الإلكتروني.",
      bn: "সাইন ইন পাতায় পাসওয়ার্ড ভুলে গেছেন লিংকটি ব্যবহার করে আপনার ইমেলের বিপরীতে নতুন পাসওয়ার্ড দিন।",
    },
  },
  {
    id: "multiple-addresses",
    group: "account",
    question: {
      en: "Can I save more than one delivery address?",
      ar: "هل يمكنني حفظ أكثر من عنوان توصيل؟",
      bn: "একাধিক ডেলিভারি ঠিকানা সংরক্ষণ করা যায়?",
    },
    answer: {
      en: "Yes. Add as many as you need under Profile & Addresses and mark one as your default for checkout.",
      ar: "نعم. أضف ما تحتاجه من عناوين ضمن الملف الشخصي والعناوين، وحدّد أحدها كعنوان افتراضي عند الدفع.",
      bn: "হ্যাঁ। প্রোফাইল ও ঠিকানা অংশে প্রয়োজনমতো যোগ করুন এবং একটিকে চেকআউটের জন্য ডিফল্ট হিসেবে চিহ্নিত করুন।",
    },
  },
];

export const faqByGroup = (group: FaqGroup) =>
  faqEntries.filter((e) => e.group === group);
