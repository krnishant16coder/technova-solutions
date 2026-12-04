import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  FileText,
  FolderKanban,
  Inbox,
  MessageSquare,
  Quote,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import type { DashboardStats, InquiryStatus } from "../../types/api";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { Badge, statusTone } from "../../components/ui/Badge";
import { ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { Button } from "../../components/ui/Button";
import { STATUS_LABELS } from "../../lib/constants";
import { formatDateTime } from "../../lib/utils";

const statusOrder: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "IN_DISCUSSION",
  "PROPOSAL_SENT",
  "CONVERTED",
  "REJECTED",
  "CLOSED",
];

export function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = (background = false) => {
    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");
    adminApi
      .dashboard()
      .then(setStats)
      .catch(() => setError("Dashboard statistics could not be loaded."))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const cards = stats
    ? [
        {
          label: "Total inquiries",
          value: stats.totalInquiries,
          detail: `${stats.newInquiries} new · ${stats.inquiriesLast7Days} in last 7 days`,
          icon: Inbox,
          to: "/admin/inquiries",
        },
        {
          label: "Published services",
          value: stats.publishedServices,
          detail: `${stats.totalServices} total`,
          icon: Sparkles,
          to: "/admin/services",
        },
        {
          label: "Published projects",
          value: stats.publishedProjects,
          detail: `${stats.totalProjects} total`,
          icon: FolderKanban,
          to: "/admin/projects",
        },
        {
          label: "Published articles",
          value: stats.publishedBlogPosts,
          detail: `${stats.totalBlogPosts} total`,
          icon: FileText,
          to: "/admin/blog",
        },
        {
          label: "Published testimonials",
          value: stats.publishedTestimonials,
          detail: `${stats.totalTestimonials} total`,
          icon: Quote,
          to: "/admin/testimonials",
        },
      ]
    : [];

  return (
    <div>
      <AdminPageHeader
        title="Dashboard"
        description="Live figures from the database. No sample or estimated statistics are shown."
        action={
          <Button variant="secondary" onClick={() => load(true)} loading={refreshing} size="sm">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
        }
      />

      {error ? <ErrorPanel message={error} onRetry={() => load()} /> : null}

      {loading ? (
        <Spinner label="Loading dashboard" />
      ) : stats ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <Link
                key={card.label}
                to={card.to}
                className="group rounded-2xl border border-line bg-surface/70 p-5 transition hover:border-primary/40 hover:bg-surface"
              >
                <div className="flex items-start justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-accent">
                    <card.icon className="h-5 w-5" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
                <p className="mt-4 font-display text-3xl font-semibold text-white">{card.value}</p>
                <p className="mt-1 text-sm font-medium text-white/80">{card.label}</p>
                <p className="mt-0.5 text-xs text-muted">{card.detail}</p>
              </Link>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <div className="table-shell">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <h2 className="font-display text-sm font-semibold text-white">Recent inquiries</h2>
                <Link to="/admin/inquiries" className="text-xs font-semibold text-accent hover:text-white">
                  View all
                </Link>
              </div>
              {stats.recentInquiries.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-muted">
                  No inquiries yet. Inquiries submitted through the website appear here immediately.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="admin-table min-w-[640px]">
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Contact</th>
                        <th>Status</th>
                        <th>Received</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentInquiries.map((inquiry) => (
                        <tr key={inquiry.id}>
                          <td>
                            <Link to={`/admin/inquiries?focus=${inquiry.id}`} className="font-mono text-xs text-accent hover:underline">
                              {inquiry.reference}
                            </Link>
                          </td>
                          <td>
                            <p className="font-medium text-white">{inquiry.fullName}</p>
                            <p className="text-xs text-muted">{inquiry.email}</p>
                          </td>
                          <td>
                            <Badge tone={statusTone(inquiry.status)}>{STATUS_LABELS[inquiry.status]}</Badge>
                          </td>
                          <td className="whitespace-nowrap text-xs text-muted">{formatDateTime(inquiry.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-line bg-surface/70 p-5">
              <h2 className="font-display text-sm font-semibold text-white">Inquiries by status</h2>
              <ul className="mt-4 space-y-3">
                {statusOrder.map((status) => {
                  const count = stats.inquiriesByStatus[status] ?? 0;
                  const total = stats.totalInquiries || 1;
                  return (
                    <li key={status}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted">{STATUS_LABELS[status]}</span>
                        <span className="font-semibold text-white">{count}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                          style={{ width: `${Math.round((count / total) * 100)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-xs leading-relaxed text-muted">
                <MessageSquare className="mb-1.5 h-3.5 w-3.5 text-accent" />
                Status changes and internal notes are saved immediately and recorded in the audit log.
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
