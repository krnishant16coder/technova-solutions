import { api } from "./api";
import type {
  ApiResponse,
  BlogPost,
  BlogPostInput,
  BlogPostSummary,
  Category,
  DashboardStats,
  Inquiry,
  InquiryStatus,
  PageResponse,
  Project,
  ProjectInput,
  ProjectSummary,
  Service,
  ServiceInput,
  SiteSettingsResponse,
  Testimonial,
  TestimonialInput,
} from "../types/api";

function data<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  return promise.then((response) => response.data.data);
}

export const adminApi = {
  dashboard: () => data(api.get<ApiResponse<DashboardStats>>("/admin/dashboard")),

  services: () => data(api.get<ApiResponse<Service[]>>("/admin/services")),
  createService: (input: ServiceInput) => data(api.post<ApiResponse<Service>>("/admin/services", input)),
  updateService: (id: string, input: ServiceInput) => data(api.put<ApiResponse<Service>>(`/admin/services/${id}`, input)),
  deleteService: (id: string) => data(api.delete<ApiResponse<void>>(`/admin/services/${id}`)),

  projects: (params: { page?: number; size?: number; q?: string; published?: boolean } = {}) =>
    data(api.get<ApiResponse<PageResponse<ProjectSummary>>>("/admin/projects", { params })),
  project: (id: string) => data(api.get<ApiResponse<Project>>(`/admin/projects/${id}`)),
  createProject: (input: ProjectInput) => data(api.post<ApiResponse<Project>>("/admin/projects", input)),
  updateProject: (id: string, input: ProjectInput) => data(api.put<ApiResponse<Project>>(`/admin/projects/${id}`, input)),
  deleteProject: (id: string) => data(api.delete<ApiResponse<void>>(`/admin/projects/${id}`)),

  inquiries: (params: {
    page?: number;
    size?: number;
    q?: string;
    status?: string;
    from?: string;
    to?: string;
  } = {}) => data(api.get<ApiResponse<PageResponse<Inquiry>>>("/admin/inquiries", { params })),
  inquiry: (id: string) => data(api.get<ApiResponse<Inquiry>>(`/admin/inquiries/${id}`)),
  updateInquiryStatus: (id: string, status: InquiryStatus) =>
    data(api.patch<ApiResponse<Inquiry>>(`/admin/inquiries/${id}/status`, { status })),
  updateInquiryNotes: (id: string, internalNotes: string) =>
    data(api.patch<ApiResponse<Inquiry>>(`/admin/inquiries/${id}/notes`, { internalNotes })),
  deleteInquiry: (id: string) => data(api.delete<ApiResponse<void>>(`/admin/inquiries/${id}`)),

  posts: (params: { page?: number; size?: number; q?: string; status?: string; categoryId?: string } = {}) =>
    data(api.get<ApiResponse<PageResponse<BlogPostSummary>>>("/admin/blog", { params })),
  post: (id: string) => data(api.get<ApiResponse<BlogPost>>(`/admin/blog/${id}`)),
  createPost: (input: BlogPostInput) => data(api.post<ApiResponse<BlogPost>>("/admin/blog", input)),
  updatePost: (id: string, input: BlogPostInput) => data(api.put<ApiResponse<BlogPost>>(`/admin/blog/${id}`, input)),
  deletePost: (id: string) => data(api.delete<ApiResponse<void>>(`/admin/blog/${id}`)),

  categories: () => data(api.get<ApiResponse<Category[]>>("/admin/blog/categories")),
  createCategory: (input: { name: string; slug?: string; description?: string }) =>
    data(api.post<ApiResponse<Category>>("/admin/blog/categories", input)),
  updateCategory: (id: string, input: { name: string; slug?: string; description?: string }) =>
    data(api.put<ApiResponse<Category>>(`/admin/blog/categories/${id}`, input)),
  deleteCategory: (id: string) => data(api.delete<ApiResponse<void>>(`/admin/blog/categories/${id}`)),

  testimonials: () => data(api.get<ApiResponse<Testimonial[]>>("/admin/testimonials")),
  createTestimonial: (input: TestimonialInput) =>
    data(api.post<ApiResponse<Testimonial>>("/admin/testimonials", input)),
  updateTestimonial: (id: string, input: TestimonialInput) =>
    data(api.put<ApiResponse<Testimonial>>(`/admin/testimonials/${id}`, input)),
  deleteTestimonial: (id: string) => data(api.delete<ApiResponse<void>>(`/admin/testimonials/${id}`)),

  settings: () => data(api.get<ApiResponse<SiteSettingsResponse>>("/admin/settings")),
  updateSettings: (settings: Record<string, string>) =>
    data(api.put<ApiResponse<SiteSettingsResponse>>("/admin/settings", { settings })),
};
