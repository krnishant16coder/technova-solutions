import { FormEvent, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Building2,
  CalendarClock,
  Globe2,
  Mail,
  Phone,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import type { Inquiry, InquiryStatus } from "../../types/api";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { Badge, statusTone } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog, Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { Field, Select, Textarea } from "../../components/ui/Field";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../lib/api";
import { INQUIRY_STATUSES, STATUS_LABELS } from "../../lib/constants";
import { formatBudget, formatDateTime } from "../../lib/utils";

export function AdminInquiriesPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState<Inquiry[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState(searchParams.get("q") ?? "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") ?? "");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const query = searchParams.get("q") ?? "";
  const status = searchParams.get("status") ?? "";

  const load = () => {
    setLoading(true);
    setError("");
    adminApi
      .inquiries({ page, size: 20, q: query || undefined, status: status || undefined })
      .then((result) => {
        setItems(result.content);
        setTotalPages(result.totalPages);
        setTotal(result.totalElements);
      })
      .catch(() => setError("Inquiries could not be loaded."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, query, status]);

  useEffect(() => {
    const focus = searchParams.get("focus");
    if (focus) {
      openDetail(focus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    setSelected(null);
    try {
      const inquiry = await adminApi.inquiry(id);
      setSelected(inquiry);
      setNotes(inquiry.internalNotes ?? "");
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setDetailLoading(false);
    }
  };

  const applyFilters = (event: FormEvent) => {
    event.preventDefault();
    const next = new URLSearchParams();
    if (searchInput.trim()) next.set("q", searchInput.trim());
    if (statusFilter) next.set("status", statusFilter);
    setSearchParams(next);
    setPage(0);
  };

  const onStatusChange = async (nextStatus: InquiryStatus) => {
    if (!selected) return;
    setSavingStatus(true);
    try {
      const updated = await adminApi.updateInquiryStatus(selected.id, nextStatus);
      setSelected(updated);
      setItems((current) => current.map((item) => (item.id === updated.id ? { ...item, status: updated.status } : item)));
      notify("Inquiry status updated.");
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setSavingStatus(false);
    }
  };

  const saveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    try {
      const updated = await adminApi.updateInquiryNotes(selected.id, notes);
      setSelected(updated);
      notify("Internal notes saved.");
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setSavingNotes(false);
    }
  };

  const deleteSelected = async () => {
    if (!selected) return;
    setDeleting(true);
    try {
      await adminApi.deleteInquiry(selected.id);
      notify("Inquiry deleted.");
      setConfirmDelete(false);
      setSelected(null);
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        next.delete("focus");
        return next;
      });
      load();
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  return (
    <div>
      <AdminPageHeader
        title="Inquiries"
        description="Every inquiry submitted through the website is stored in the database first. Email delivery is a separate, fail-safe step."
      />

      <form onSubmit={applyFilters} className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search reference, name, email, company or description"
            aria-label="Search inquiries"
            className="w-full rounded-lg border border-white/10 bg-ink/70 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-muted/50 outline-none focus:border-primary"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by status"
          className="sm:w-48"
        >
          <option value="">All statuses</option>
          {INQUIRY_STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="secondary">
          Apply filters
        </Button>
      </form>

      {error ? <ErrorPanel message={error} onRetry={load} /> : null}

      {loading ? (
        <Spinner label="Loading inquiries" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Mail className="h-8 w-8" />}
          title={query || status ? "No inquiries match these filters" : "No inquiries yet"}
          description="Inquiries submitted through the public contact form will appear here immediately, even if email delivery is unavailable."
        />
      ) : (
        <div className="table-shell">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="text-xs text-muted">
              {total} {total === 1 ? "inquiry" : "inquiries"}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Contact</th>
                  <th>Company / country</th>
                  <th>Status</th>
                  <th>Received</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td className="whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openDetail(inquiry.id)}
                        className="font-mono text-xs text-accent hover:underline"
                      >
                        {inquiry.reference}
                      </button>
                    </td>
                    <td>
                      <p className="font-medium text-white">{inquiry.fullName}</p>
                      <p className="text-xs text-muted">{inquiry.email}</p>
                    </td>
                    <td className="text-xs text-muted">
                      <p>{inquiry.company || "—"}</p>
                      <p>{inquiry.country}</p>
                    </td>
                    <td>
                      <Badge tone={statusTone(inquiry.status)}>{STATUS_LABELS[inquiry.status]}</Badge>
                    </td>
                    <td className="whitespace-nowrap text-xs text-muted">{formatDateTime(inquiry.createdAt)}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(inquiry.id)}
                        className="text-xs font-semibold text-accent transition hover:text-white"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      )}

      <Modal
        open={Boolean(selected) || detailLoading}
        onClose={() => setSelected(null)}
        title={selected ? selected.reference : "Loading inquiry"}
        description={selected ? formatDateTime(selected.createdAt) : undefined}
        size="xl"
      >
        {detailLoading ? (
          <Spinner label="Loading inquiry details" />
        ) : selected ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={statusTone(selected.status)}>{STATUS_LABELS[selected.status]}</Badge>
              <Badge tone="muted">{selected.source}</Badge>
              {selected.services.map((service) => (
                <Badge key={`${service.serviceId}-${service.title}`} tone="primary">
                  {service.title}
                </Badge>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted">Contact</h3>
                <ul className="mt-3 space-y-2.5 text-sm">
                  <li className="flex items-start gap-2.5">
                    <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span className="text-white">{selected.fullName}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <a href={`mailto:${selected.email}`} className="break-all text-white hover:text-accent">
                      {selected.email}
                    </a>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <a href={`tel:${selected.phone}`} className="text-white hover:text-accent">
                      {selected.phone}
                    </a>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span className="text-white">{selected.company || "No company provided"}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span className="text-white">{selected.country}</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted">Project</h3>
                <dl className="mt-3 space-y-2.5 text-sm">
                  <div>
                    <dt className="text-xs text-muted">Budget</dt>
                    <dd className="text-white">{formatBudget(selected.budgetMin, selected.budgetMax, selected.currency)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Timeline</dt>
                    <dd className="flex items-center gap-1.5 text-white">
                      <CalendarClock className="h-3.5 w-3.5 text-accent" /> {selected.expectedTimeline}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Last updated</dt>
                    <dd className="text-white">{formatDateTime(selected.updatedAt)}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted">Project description</h3>
              <p className="mt-2 whitespace-pre-line rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm leading-relaxed text-white/85">
                {selected.projectDescription}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status" htmlFor="inquiry-status" hint="Changes are saved immediately and audited.">
                <Select
                  id="inquiry-status"
                  value={selected.status}
                  disabled={savingStatus}
                  onChange={(event) => void onStatusChange(event.target.value as InquiryStatus)}
                >
                  {INQUIRY_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {STATUS_LABELS[value]}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs leading-relaxed text-muted">
                Status and notes are visible to admins only. Customer emails are never triggered by internal updates.
              </div>
            </div>

            <div>
              <Field
                label="Internal notes"
                htmlFor="inquiry-notes"
                hint="Visible only to signed-in staff. Maximum 5000 characters."
              >
                <Textarea
                  id="inquiry-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={5000}
                  rows={4}
                  placeholder="Discovery call notes, follow-up dates, proposal status…"
                />
              </Field>
              <div className="mt-2 flex justify-end">
                <Button type="button" variant="secondary" size="sm" onClick={saveNotes} loading={savingNotes}>
                  Save notes
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: Inquiry ${selected.reference}`)}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/5"
                >
                  <Mail className="h-3.5 w-3.5" /> Reply by email
                </a>
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/5"
                >
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
              </div>
              {isSuperAdmin ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-300 transition hover:text-red-200"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete inquiry
                </button>
              ) : (
                <span className="text-[11px] text-muted">Only a super admin can delete inquiries.</span>
              )}
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this inquiry?"
        message={`This permanently removes ${selected?.reference ?? "the inquiry"} and its service selections. This action cannot be undone.`}
        busy={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={deleteSelected}
      />
    </div>
  );
}
