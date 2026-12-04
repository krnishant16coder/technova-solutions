import { Component, lazy, Suspense, type ErrorInfo, type ReactNode } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";
import { ToastProvider } from "./context/ToastContext";
import { PublicLayout, ScrollToTop } from "./components/layout/PublicLayout";
import { HomePage } from "./pages/public/HomePage";
import { AboutPage } from "./pages/public/AboutPage";
import { ServicesPage } from "./pages/public/ServicesPage";
import { ServiceDetailPage } from "./pages/public/ServiceDetailPage";
import { PortfolioPage } from "./pages/public/PortfolioPage";
import { ProjectDetailPage } from "./pages/public/ProjectDetailPage";
import { BlogPage } from "./pages/public/BlogPage";
import { BlogPostPage } from "./pages/public/BlogPostPage";
import { ContactPage } from "./pages/public/ContactPage";
import { PrivacyPage } from "./pages/public/PrivacyPage";
import { TermsPage } from "./pages/public/TermsPage";
import { NotFoundPage } from "./pages/public/NotFoundPage";

const AdminLoginPage = lazy(() =>
  import("./pages/admin/AdminLoginPage").then((module) => ({ default: module.AdminLoginPage })),
);
const AdminLayout = lazy(() =>
  import("./pages/admin/AdminLayout").then((module) => ({ default: module.AdminLayout })),
);
const AdminDashboardPage = lazy(() =>
  import("./pages/admin/AdminDashboardPage").then((module) => ({ default: module.AdminDashboardPage })),
);
const AdminInquiriesPage = lazy(() =>
  import("./pages/admin/AdminInquiriesPage").then((module) => ({ default: module.AdminInquiriesPage })),
);
const AdminServicesPage = lazy(() =>
  import("./pages/admin/AdminServicesPage").then((module) => ({ default: module.AdminServicesPage })),
);
const AdminProjectsPage = lazy(() =>
  import("./pages/admin/AdminProjectsPage").then((module) => ({ default: module.AdminProjectsPage })),
);
const AdminBlogPage = lazy(() =>
  import("./pages/admin/AdminBlogPage").then((module) => ({ default: module.AdminBlogPage })),
);
const AdminCategoriesPage = lazy(() =>
  import("./pages/admin/AdminCategoriesPage").then((module) => ({ default: module.AdminCategoriesPage })),
);
const AdminTestimonialsPage = lazy(() =>
  import("./pages/admin/AdminTestimonialsPage").then((module) => ({ default: module.AdminTestimonialsPage })),
);
const AdminSettingsPage = lazy(() =>
  import("./pages/admin/AdminSettingsPage").then((module) => ({ default: module.AdminSettingsPage })),
);

function AdminFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted">
      <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      Loading…
    </div>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled application error", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
          <p className="eyebrow">Something went wrong</p>
          <h1 className="mt-3 font-display text-2xl font-semibold text-white">The page could not be displayed</h1>
          <p className="mt-2 max-w-md text-sm text-muted">
            An unexpected error occurred. Reload the page to try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6D28D9]"
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ToastProvider>
          <SettingsProvider>
            <AuthProvider>
              <ScrollToTop />
              <Routes>
                <Route element={<PublicLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="services" element={<ServicesPage />} />
                  <Route path="services/:slug" element={<ServiceDetailPage />} />
                  <Route path="portfolio" element={<PortfolioPage />} />
                  <Route path="portfolio/:slug" element={<ProjectDetailPage />} />
                  <Route path="blog" element={<BlogPage />} />
                  <Route path="blog/:slug" element={<BlogPostPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="privacy" element={<PrivacyPage />} />
                  <Route path="terms" element={<TermsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route
                  path="/admin/login"
                  element={
                    <Suspense fallback={<AdminFallback />}>
                      <AdminLoginPage />
                    </Suspense>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <Suspense fallback={<AdminFallback />}>
                      <AdminLayout />
                    </Suspense>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="inquiries" element={<AdminInquiriesPage />} />
                  <Route path="services" element={<AdminServicesPage />} />
                  <Route path="projects" element={<AdminProjectsPage />} />
                  <Route path="blog" element={<AdminBlogPage />} />
                  <Route path="blog/categories" element={<AdminCategoriesPage />} />
                  <Route path="testimonials" element={<AdminTestimonialsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Routes>
            </AuthProvider>
          </SettingsProvider>
        </ToastProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
