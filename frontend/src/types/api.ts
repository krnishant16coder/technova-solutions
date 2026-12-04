export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  timestamp: string;
}

export interface ApiError {
  success: false;
  message: string;
  code: string;
  timestamp: string;
  fieldErrors?: Record<string, string> | null;
  retryAfterSeconds?: number | null;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export type Role = "SUPER_ADMIN" | "ADMIN";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  expiresIn: number;
  user: User;
}

export interface PublicSettings {
  companyName: string;
  legalName: string;
  tagline: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  logoUrl: string;
  faviconUrl: string;
  socialLinks: Record<string, string>;
  footerAbout: string;
  footerCopyright: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  seoOgImageUrl: string;
  businessHours: string;
  legalLastUpdated: string;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  detailedInformation: string | null;
  icon: string | null;
  imageUrl: string | null;
  features: string[];
  technologies: string[];
  benefits: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  ctaLabel: string;
  ctaUrl: string | null;
  published: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  coverImageUrl: string | null;
  technologies: string[];
  featured: boolean;
  published: boolean;
  completedYear: number | null;
  displayOrder: number;
}

export interface ProjectImage {
  id: string;
  imageUrl: string;
  altText: string | null;
  displayOrder: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  coverImageUrl: string | null;
  demoUrl: string | null;
  githubUrl: string | null;
  technologies: string[];
  challenge: string | null;
  solution: string | null;
  outcome: string | null;
  clientDisplayName: string | null;
  completedYear: number | null;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  images: ProjectImage[];
  relatedProjects: ProjectSummary[];
  createdAt: string;
  updatedAt: string;
}

export type InquiryStatus =
  | "NEW"
  | "CONTACTED"
  | "IN_DISCUSSION"
  | "PROPOSAL_SENT"
  | "CONVERTED"
  | "REJECTED"
  | "CLOSED";

export type InquirySource = "WEBSITE" | "CONTACT" | "REFERRAL" | "OTHER";

export interface Inquiry {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  company: string | null;
  country: string;
  currency: string;
  budgetMin: number | null;
  budgetMax: number | null;
  projectDescription: string;
  expectedTimeline: string;
  status: InquiryStatus;
  source: InquirySource;
  internalNotes: string | null;
  services: { serviceId: string | null; title: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface InquirySubmitted {
  id: string;
  reference: string;
  message: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  publishedPosts: number;
}

export type BlogStatus = "DRAFT" | "PUBLISHED";

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  category: CategorySummary | null;
  authorName: string;
  status: BlogStatus;
  publishedAt: string | null;
  readingMinutes: number | null;
  tags: string[];
  featured: boolean;
}

export interface BlogPost extends Omit<BlogPostSummary, "status"> {
  content: string;
  authorRole: string | null;
  authorAvatarUrl: string | null;
  status: BlogStatus;
  seoTitle: string | null;
  seoDescription: string | null;
  relatedPosts: BlogPostSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  clientRole: string | null;
  clientCompany: string | null;
  content: string;
  rating: number | null;
  avatarUrl: string | null;
  published: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalInquiries: number;
  newInquiries: number;
  inquiriesLast7Days: number;
  totalProjects: number;
  publishedProjects: number;
  totalServices: number;
  publishedServices: number;
  totalBlogPosts: number;
  publishedBlogPosts: number;
  totalTestimonials: number;
  publishedTestimonials: number;
  inquiriesByStatus: Record<InquiryStatus, number>;
  recentInquiries: {
    id: string;
    reference: string;
    fullName: string;
    email: string;
    company: string | null;
    country: string;
    status: InquiryStatus;
    createdAt: string;
  }[];
}

export interface SiteSettingsResponse {
  settings: Record<string, string>;
}

export interface StoredImage {
  url: string;
  publicId: string;
}

export interface ServiceInput {
  title: string;
  slug?: string;
  shortDescription: string;
  description: string;
  detailedInformation?: string;
  icon?: string;
  imageUrl?: string;
  features?: string[];
  technologies?: string[];
  benefits?: string[];
  seoTitle?: string;
  seoDescription?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  published?: boolean;
  displayOrder?: number;
}

export interface ProjectInput {
  title: string;
  slug?: string;
  summary: string;
  description: string;
  category: string;
  coverImageUrl?: string;
  demoUrl?: string;
  githubUrl?: string;
  technologies?: string[];
  challenge?: string;
  solution?: string;
  outcome?: string;
  clientDisplayName?: string;
  completedYear?: number | null;
  featured?: boolean;
  published?: boolean;
  displayOrder?: number;
  seoTitle?: string;
  seoDescription?: string;
  images?: { imageUrl: string; altText?: string; displayOrder?: number }[];
}

export interface TestimonialInput {
  clientName: string;
  clientRole?: string;
  clientCompany?: string;
  content: string;
  rating?: number | null;
  avatarUrl?: string;
  published?: boolean;
  displayOrder?: number;
}

export interface BlogPostInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverImageUrl?: string;
  categoryId?: string | null;
  authorName: string;
  authorRole?: string;
  authorAvatarUrl?: string;
  status: BlogStatus;
  publishedAt?: string | null;
  readingMinutes?: number | null;
  tags?: string[];
  seoTitle?: string;
  seoDescription?: string;
  featured?: boolean;
}

export interface InquiryInput {
  fullName: string;
  email: string;
  phone: string;
  company?: string;
  country: string;
  serviceIds: string[];
  budgetCurrency: string;
  budgetMin?: number;
  budgetMax?: number;
  projectDescription: string;
  expectedTimeline: string;
  source?: string;
  consent: boolean;
  website?: string;
  formStartedAt: number;
}
