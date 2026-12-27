export type Locale = "en" | "ja";

export type SiteConfig = {
  name: string;
  title: string;
  description: string;
  origin: string;
  og: string;
  keywords: string[];
  creator: {
    name: string;
    url: string;
  };
  resume: Record<Locale, { href: string; fileName: string }>;
  socials: {
    github: string;
    x_jp: string;
    x_global: string;
    zenn: string;
    linkedin: string;
  };
};

// src/i18n/messages の items の形
export type TimelineItem = {
  iconType: "calendar" | "briefcase" | "graduation" | "award" | "book" | "code" | "sparkles";
  period: string;
  title: string;
  description?: string;
  link: string;
};

export type ProjectItem = {
  iconType: "globe" | "smartphone" | "cart" | "chart" | "music" | "book" | "code" | "user";
  period: string;
  title: string;
  description?: string;
  technologies: readonly string[];
  link?: string;
  github?: string;
  status: "Live" | "Development";
};

export type NewsItem = {
  iconType: "BookOpen" | "Users";
  date: string;
  title: string;
  description?: string;
  category: string;
  link?: string;
  type: string;
};

export type SkillItem = {
  name: string;
  experience: string;
  proficiency: number;
  description: string;
  category: string;
  link?: string;
};
