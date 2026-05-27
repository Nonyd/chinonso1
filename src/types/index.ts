export type NavItem = {
  label: string;
  href: string;
};

export type BookWithMeta = {
  id: string;
  title: string;
  slug: string;
  description: string;
  excerpt?: string | null;
  coverImage?: string | null;
  priceNgn: number;
  priceUsd: number;
  published: boolean;
  featured: boolean;
  totalSales: number;
};

export type PostWithMeta = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  coverImage?: string | null;
  category: string;
  published: boolean;
  featured: boolean;
  readingTime?: number | null;
  views: number;
  publishedAt?: Date | null;
};

export type SiteSettings = {
  siteTitle: string;
  siteTagline: string;
  heroHeadline: string;
  heroSubtext: string;
  aboutHeadline: string;
  aboutBody: string;
  contactEmail: string;
  paystackPublicKey: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  smtpHost: string;
  smtpPort: string;
  smtpUser: string;
  smtpPassword: string;
  twitterUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
};
