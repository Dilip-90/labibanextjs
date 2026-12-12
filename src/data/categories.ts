import type { Category } from "@/types";

export const categories: Category[] = [
  {
    slug: "women",
    name: { en: "Women", ar: "نسائي", bn: "মহিলা" },
    description: {
      en: "Abayas, maxi dresses, kolos, kurtis and lounge pieces in sizes XS to 3XL.",
      ar: "عبايات وفساتين طويلة وكلوس وكورتي وملابس منزلية بمقاسات من XS إلى 3XL.",
      bn: "আবায়া, ম্যাক্সি, কলস, কুর্তি ও লাউঞ্জ পোশাক — XS থেকে 3XL সাইজে।",
    },
    image: "/images/product_1.jpeg",
    subcategories: [
      {
        slug: "kolos-maxi",
        name: { en: "Kolos & Maxi", ar: "كلوس وفساتين طويلة", bn: "কলস ও ম্যাক্সি" },
        description: {
          en: "Full-length dresses in signature Mokmol knit and flowing crepe.",
          ar: "فساتين بطول كامل من قماش مكمل المميز والكريب المنسدل.",
          bn: "নিজস্ব মকমল নিট ও নরম ক্রেপে ফুল-লেংথ পোশাক।",
        },
      },
      {
        slug: "abaya-modest",
        name: { en: "Abaya & Modest", ar: "عبايات ومحتشم", bn: "আবায়া ও শালীন" },
        description: {
          en: "Open, closed and kimono abayas cut for everyday wear.",
          ar: "عبايات مفتوحة ومغلقة وكيمونو مصممة للاستخدام اليومي.",
          bn: "প্রতিদিনের জন্য ওপেন, ক্লোজড ও কিমোনো আবায়া।",
        },
      },
      {
        slug: "nightwear-lounge",
        name: { en: "Nightwear & Lounge", ar: "ملابس نوم ومنزل", bn: "নাইটওয়্যার ও লাউঞ্জ" },
        description: {
          en: "Soft night dresses, kaftans and robes for at home.",
          ar: "فساتين نوم وقفاطين وأرواب ناعمة للمنزل.",
          bn: "ঘরে পরার নরম নাইট ড্রেস, কাফতান ও রোব।",
        },
      },
      {
        slug: "kurti-tunic",
        name: { en: "Kurti & Tunic", ar: "كورتي وتونيك", bn: "কুর্তি ও টিউনিক" },
        description: {
          en: "Long kurtis and tunics that layer over trousers.",
          ar: "كورتي وتونيك بأطوال طويلة تُلبس فوق البنطلون.",
          bn: "প্যান্টের সঙ্গে পরার লম্বা কুর্তি ও টিউনিক।",
        },
      },
    ],
  },
  {
    slug: "men",
    name: { en: "Men", ar: "رجالي", bn: "পুরুষ" },
    description: {
      en: "Panjabi, shirts and loungewear in breathable cottons and linen blends.",
      ar: "بنجابي وقمصان وملابس منزلية من أقمشة قطنية وخلطات كتان تسمح بمرور الهواء.",
      bn: "আরামদায়ক সুতি ও লিনেন মিশ্রণে পাঞ্জাবি, শার্ট ও লাউঞ্জওয়্যার।",
    },
    image: "/images/placeholder-product.png",
    subcategories: [
      {
        slug: "panjabi",
        name: { en: "Panjabi", ar: "بنجابي", bn: "পাঞ্জাবি" },
        description: {
          en: "Cotton and blended panjabi for everyday and festive wear.",
          ar: "بنجابي من القطن والخلطات للاستخدام اليومي والمناسبات.",
          bn: "প্রতিদিন ও উৎসবের জন্য সুতি ও মিশ্র কাপড়ের পাঞ্জাবি।",
        },
      },
      {
        slug: "shirts",
        name: { en: "Shirts", ar: "قمصان", bn: "শার্ট" },
        description: {
          en: "Oxford, linen and twill shirts in a regular everyday cut.",
          ar: "قمصان أوكسفورد وكتان وتويل بقَصّة يومية معتادة.",
          bn: "অক্সফোর্ড, লিনেন ও টুইল শার্ট — রেগুলার দৈনন্দিন কাটে।",
        },
      },
      {
        slug: "loungewear",
        name: { en: "Loungewear", ar: "ملابس منزلية", bn: "লাউঞ্জওয়্যার" },
        description: {
          en: "Jersey sets and pyjamas made for rest.",
          ar: "أطقم جيرسي وبيجامات مصنوعة للراحة.",
          bn: "বিশ্রামের জন্য তৈরি জার্সি সেট ও পায়জামা।",
        },
      },
    ],
  },
];
