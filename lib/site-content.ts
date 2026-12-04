import { unstable_noStore } from "next/cache";
import { cache } from "react";
import { DEFAULT_MEMBERSHIP_PLANS } from "./pricing";
import { createSupabasePublicServerClient } from "./supabase/public-server";
import { getSupabaseConfig } from "./supabase/config";

export const SITE_PAGE_KEYS = [
  "fitness",
  "wellness",
  "membership",
  "coach",
  "education",
  "online-programmes",
  "talks",
  "media",
  "community",
  "corporate-wellness",
  "about",
  "contact",
  "shop",
] as const;

export type SitePageKey = typeof SITE_PAGE_KEYS[number];

export type SitePageCopy = {
  eyebrow: string;
  title: string;
  lead: string;
  imageUrl: string;
};

export type SiteProgram = {
  number: string;
  title: string;
  text: string;
  link: string;
  href: string;
};

export type SiteContent = {
  settings: {
    tagline: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
  };
  home: {
    hero: {
      eyebrow: string;
      title: string;
      accent: string;
      lead: string;
      imageUrl: string;
      primaryLabel: string;
      primaryHref: string;
      secondaryLabel: string;
      secondaryHref: string;
    };
    programs: {
      eyebrow: string;
      title: string;
      scheduleLabel: string;
      scheduleTime: string;
      items: SiteProgram[];
    };
    membership: {
      eyebrow: string;
      title: string;
      note: string;
    };
    coach: {
      eyebrow: string;
      title: string;
      text: string;
    };
    education: {
      eyebrow: string;
      title: string;
      text: string;
      linkLabel: string;
    };
    shop: {
      eyebrow: string;
      title: string;
      text: string;
      linkLabel: string;
    };
    members: {
      eyebrow: string;
      title: string;
      text: string;
    };
    about: {
      eyebrow: string;
      title: string;
      body: string[];
    };
    contact: {
      eyebrow: string;
      title: string;
      text: string;
    };
    ecosystem: {
      eyebrow: string;
      title: string;
      items: Array<{
        title: string;
        text: string;
        href: string;
      }>;
    };
  };
  pages: Record<SitePageKey, SitePageCopy>;
  membershipPlans: Array<{
    name: string;
    amount: number;
    description: string;
  }>;
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  settings: {
    tagline: "Move well. Feel well. Live well.",
    phone: "09064322414",
    whatsapp: "08160708140",
    email: "exceptionalnumberedoasis@gmail.com",
    address: "15 Omotayo Awoyemi Crescent, Sabo Oniba, Ojo, Lagos, Nigeria",
  },
  home: {
    hero: {
      eyebrow: "Body · Mind · Energy",
      title: "Move with",
      accent: "purpose.",
      lead: "Fitness and wellbeing for real life. Move more, feel stronger, ease your mind, and build healthy habits that stay with you.",
      imageUrl: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=85",
      primaryLabel: "Explore BME",
      primaryHref: "/fitness",
      secondaryLabel: "Book a coach",
      secondaryHref: "/coach",
    },
    programs: {
      eyebrow: "BME gym programmes",
      title: "Train for strength, stamina and mobility.",
      scheduleLabel: "Daily sessions",
      scheduleTime: "7:00–9:00 AM",
      items: [
        { number: "01", title: "Aerobics", text: "A group cardio workout with repeated movements to build stamina and get your heart moving. Choose a comfortable pace; ask BME about class format and current availability.", link: "Explore aerobics", href: "/fitness" },
        { number: "02", title: "Strength training", text: "Practise resistance exercises to build practical strength and confidence. Beginners can ask staff for help choosing a suitable starting point and checking their form.", link: "Explore strength training", href: "/fitness" },
        { number: "03", title: "Yoga and mobility", text: "Use mindful movement, balance, flexibility and breathing to support mobility and recovery. Ask BME which group or beginner-friendly options are currently available.", link: "Explore yoga and mobility", href: "/fitness" },
        { number: "04", title: "Personal coaching", text: "Get one-to-one guidance around your fitness goals and training routine. Coaching is enquiry-based; confirm the coach, schedule, availability and price with BME.", link: "Ask about coaching", href: "/coach" },
      ],
    },
    membership: {
      eyebrow: "Membership",
      title: "Make BME part of your routine.",
      note: "Membership prices are shown in NGN. Contact BME to confirm availability and payment; no online payment is collected.",
    },
    coach: {
      eyebrow: "Personal support",
      title: "Book a coach.",
      text: "Get support with movement, strength, or wellbeing. Contact BME to discuss coaching options and availability.",
    },
    education: {
      eyebrow: "Knowledge you can use",
      title: "Good health grows with understanding.",
      text: "BME Talks and practical gym education make it easier to understand your training, care for your wellbeing, and make informed choices—one useful lesson at a time.",
      linkLabel: "Explore BME Education",
    },
    shop: {
      eyebrow: "The BME shop",
      title: "Tools for your wellbeing journey.",
      text: "Explore BME shorts, hoodies, polo shirts, and creatine. Prices are listed in the shop; delivery fees are confirmed before dispatch.",
      linkLabel: "View products and prices",
    },
    members: {
      eyebrow: "Your BME community",
      title: "Your BME account.",
      text: "Create an account to access your private member area, or log in if you’re already part of BME.",
    },
    about: {
      eyebrow: "Body · Mind · Energy",
      title: "Wellbeing is the whole picture.",
      body: [
        "Body. Build strength, improve mobility, and support your fitness through aerobics and strength training.",
        "Mind. Reduce stress, find balance through yoga, and learn practical ways to care for your wellbeing.",
        "Energy. Develop healthy habits and sustainable routines that help you feel ready for everyday life.",
      ],
    },
    contact: {
      eyebrow: "Start a conversation",
      title: "We’re here to help you find your next step.",
      text: "Whether you’re new to fitness or building on what you already know, contact BME about classes, membership, or the shop.",
    },
    ecosystem: {
      eyebrow: "More ways to experience BME",
      title: "A connected wellness ecosystem.",
      items: [
        { title: "Wellness", text: "Yoga, breath, and conscious living", href: "/wellness" },
        { title: "Education", text: "BME School of Subtle Science", href: "/education" },
        { title: "Online programmes", text: "Digital learning and training", href: "/online-programmes" },
        { title: "Media", text: "Talks, video, audio, and articles", href: "/media" },
        { title: "Community", text: "Events, challenges, and connection", href: "/community" },
        { title: "Corporate wellness", text: "Workplace and partnership enquiries", href: "/corporate-wellness" },
        { title: "About BME", text: "Our philosophy and framework", href: "/about" },
        { title: "Contact", text: "Connect with the BME team", href: "/contact" },
      ],
    },
  },
  pages: {
    fitness: {
      eyebrow: "BME fitness",
      title: "Build a stronger body.",
      lead: "Start simply with group aerobics, strength training or yoga and mobility. Choose a gym access plan that fits your schedule, then ask BME to confirm the class timetable and the right starting point for you.",
      imageUrl: "",
    },
    wellness: {
      eyebrow: "BME wellness",
      title: "Make room to reset.",
      lead: "Support the mind and energy through mindful movement, self-awareness, recovery education, and habits for everyday life.",
      imageUrl: "",
    },
    membership: {
      eyebrow: "BME membership",
      title: "Make BME part of your routine.",
      lead: "Choose from the published daily, weekly, and monthly gym access rates. Membership gives you a way to make regular fitness and wellbeing part of your routine.",
      imageUrl: "",
    },
    coach: {
      eyebrow: "Personal support",
      title: "Book a coach.",
      lead: "Personal coaching can help you create a more focused approach to training, movement, and healthy routines. Tell BME what you want to work on, and ask which services are currently available.",
      imageUrl: "",
    },
    education: {
      eyebrow: "BME education",
      title: "Learn the whole picture.",
      lead: "BME education explores fitness, wellness, self-awareness, and the relationship between body, mind, and energy.",
      imageUrl: "",
    },
    "online-programmes": {
      eyebrow: "BME online",
      title: "BME, wherever you are.",
      lead: "The BME brief sets out a future digital programme catalogue for training, yoga, wellness education, and member learning.",
      imageUrl: "",
    },
    talks: {
      eyebrow: "Knowledge you can use",
      title: "BME Talks.",
      lead: "BME Talks is a space for fitness, wellness, education, and reflection on the Body, Mind, Energy approach.",
      imageUrl: "",
    },
    media: {
      eyebrow: "BME media",
      title: "Ideas worth sharing.",
      lead: "BME Media brings together conversations, educational content, movement demonstrations, articles, and community stories.",
      imageUrl: "",
    },
    community: {
      eyebrow: "BME community",
      title: "Move forward together.",
      lead: "BME’s community vision brings people together around fitness, yoga, wellness, conscious living, and shared progress.",
      imageUrl: "",
    },
    "corporate-wellness": {
      eyebrow: "BME for organisations",
      title: "Wellbeing at work.",
      lead: "BME’s corporate wellness catalogue is for organisations interested in movement, wellbeing education, and healthier workplace routines. Each partnership begins with a conversation about the people it should serve and the organisation’s goals.",
      imageUrl: "",
    },
    about: {
      eyebrow: "Body · Mind · Energy",
      title: "Wellbeing is the whole picture.",
      lead: "BME is a fitness, wellness, education, lifestyle, and human-development brand. The gym is one way people experience a wider ecosystem built around human wholeness.",
      imageUrl: "",
    },
    contact: {
      eyebrow: "Start a conversation",
      title: "Contact BME.",
      lead: "Have a question about joining a class, becoming a member, coaching, products, or the wider BME ecosystem? Contact the team and they can help confirm what is available and what to do next.",
      imageUrl: "",
    },
    shop: {
      eyebrow: "The BME shop",
      title: "BME essentials.",
      lead: "Training wear and wellness essentials for your BME routine. Browse current prices, then ask our team to confirm availability, product options, delivery, and payment.",
      imageUrl: "",
    },
  },
  membershipPlans: DEFAULT_MEMBERSHIP_PLANS,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function matchesShape<T>(template: T, value: unknown, key = ""): value is T {
  if (typeof template === "string") {
    if (typeof value !== "string" || value.length > 2000) return false;
    if (key.toLowerCase().includes("href")) {
      if (value === "") return true;
      if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return true;
      try {
        const url = new URL(value);
        return ["https:", "http:", "mailto:", "tel:"].includes(url.protocol);
      } catch {
        return false;
      }
    }
    if (key.toLowerCase().includes("imageurl")) {
      if (value === "") return true;
      if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) return true;
      try {
        return new URL(value).protocol === "https:";
      } catch {
        return false;
      }
    }
    return true;
  }
  if (typeof template === "number") {
    return typeof value === "number" && Number.isInteger(value) && value >= 0;
  }
  if (Array.isArray(template)) {
    if (!Array.isArray(value) || value.length > 50) return false;
    const example = template[0];
    return value.every((item) => example === undefined || matchesShape(example, item));
  }
  if (isRecord(template)) {
    if (!isRecord(value)) return false;
    return Object.entries(template).every(([childKey, childTemplate]) =>
      childKey in value && matchesShape(childTemplate, value[childKey], childKey),
    ) && Object.keys(value).every((childKey) => childKey in template);
  }
  return typeof value === typeof template;
}

export function isSiteContent(value: unknown): value is SiteContent {
  return matchesShape(DEFAULT_SITE_CONTENT, value)
    && value.membershipPlans.every((plan) => plan.amount > 0);
}

export const getPublicSiteContent = cache(async (): Promise<SiteContent> => {
  unstable_noStore();
  if (!getSupabaseConfig()) return DEFAULT_SITE_CONTENT;

  const supabase = createSupabasePublicServerClient();
  let result;
  try {
    result = await supabase
      .from("site_content")
      .select("content")
      .eq("id", "public")
      .maybeSingle();
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    console.error("Public site content could not reach Supabase; serving bundled site content.", error);
    return DEFAULT_SITE_CONTENT;
  }
  const { data, error } = result;

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") return DEFAULT_SITE_CONTENT;
    throw new Error(`Unable to load public site content: ${error.message}`);
  }
  if (!data) return DEFAULT_SITE_CONTENT;
  if (!isSiteContent(data.content)) {
    throw new Error("Saved site content has an invalid structure. Open the admin content editor and save it again.");
  }
  return data.content;
});
