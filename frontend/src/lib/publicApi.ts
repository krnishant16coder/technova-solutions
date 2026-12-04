import { api } from "./api";
import type {
  ApiResponse,
  BlogPost,
  BlogPostSummary,
  Category,
  InquiryInput,
  InquirySubmitted,
  PageResponse,
  Project,
  ProjectSummary,
  PublicSettings,
  Service,
  Testimonial,
} from "../types/api";

export const publicApi = {
  async settings() {
    const response = await api.get<ApiResponse<PublicSettings>>("/settings/public");
    return response.data.data;
  },
  async services() {
    const response = await api.get<ApiResponse<Service[]>>("/services");
    return response.data.data;
  },
  async service(slug: string) {
    const response = await api.get<ApiResponse<Service>>(`/services/${encodeURIComponent(slug)}`);
    return response.data.data;
  },
  async projects(params: { page?: number; size?: number; category?: string } = {}) {
    const response = await api.get<ApiResponse<PageResponse<ProjectSummary>>>("/projects", { params });
    return response.data.data;
  },
  async featuredProjects(limit = 6) {
    const response = await api.get<ApiResponse<ProjectSummary[]>>("/projects/featured", { params: { limit } });
    return response.data.data;
  },
  async projectCategories() {
    const response = await api.get<ApiResponse<string[]>>("/projects/categories");
    return response.data.data;
  },
  async project(slug: string) {
    const response = await api.get<ApiResponse<Project>>(`/projects/${encodeURIComponent(slug)}`);
    return response.data.data;
  },
  async testimonials() {
    const response = await api.get<ApiResponse<Testimonial[]>>("/testimonials");
    return response.data.data;
  },
  async posts(params: { page?: number; size?: number; category?: string; q?: string } = {}) {
    const response = await api.get<ApiResponse<PageResponse<BlogPostSummary>>>("/blog", { params });
    return response.data.data;
  },
  async featuredPosts(limit = 3) {
    const response = await api.get<ApiResponse<BlogPostSummary[]>>("/blog/featured", { params: { limit } });
    return response.data.data;
  },
  async categories() {
    const response = await api.get<ApiResponse<Category[]>>("/blog/categories");
    return response.data.data;
  },
  async post(slug: string) {
    const response = await api.get<ApiResponse<BlogPost>>(`/blog/${encodeURIComponent(slug)}`);
    return response.data.data;
  },
  async submitInquiry(input: InquiryInput) {
    const response = await api.post<ApiResponse<InquirySubmitted>>("/inquiries", input);
    return response.data.data;
  },
};
