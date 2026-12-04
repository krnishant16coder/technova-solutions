import { useEffect, useState } from "react";
import { Pencil, Plus, Quote, Trash2 } from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import type { Testimonial, TestimonialInput } from "../../types/api";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog, Modal } from "../../components/ui/Modal";
import { Checkbox, Field, Input, Select, Textarea } from "../../components/ui/Field";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../lib/api";
import { formatDate } from "../../lib/utils";

interface FormState {
  clientName: string;
  clientRole: string;
  clientCompany: string;
  content: string;
  rating: string;
  avatarUrl: string;
  published: boolean;
  displayOrder: string;
}

const emptyForm: FormState = {
  clientName: "",
  clientRole: "",
  clientCompany: "",
  content: "",
  rating: "5",
  avatarUrl: "",
  published: false,
  displayOrder: "0",
};

export function AdminTestimonialsPage() {
  const { notify } = useToast();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    setError("");
    adminApi
      .testimonials()
      .then(setTestimonials)
      .catch(() => setError("Testimonials could not be loaded."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: String(testimonials.length) });
    setModalOpen(true);
  };

  const openEdit = (testimonial: Testimonial) => {
    setEditing(testimonial);
    setForm({
      clientName: testimonial.clientName,
      clientRole: testimonial.clientRole ?? "",
      clientCompany: testimonial.clientCompany ?? "",
      content: testimonial.content,
      rating: testimonial.rating ? String(testimonial.rating) : "",
      avatarUrl: testimonial.avatarUrl ?? "",
      published: testimonial.published,
      displayOrder: String(testimonial.displayOrder),
    });
    setModalOpen(true);
  };

  const submit = async () => {
    if (!form.clientName.trim() || !form.content.trim()) {
      notify("Client name and testimonial content are required.", "error");
      return;
    }
    setSaving(true);
    const payload: TestimonialInput = {
      clientName: form.clientName.trim(),
      clientRole: form.clientRole.trim() || undefined,
      clientCompany: form.clientCompany.trim() || undefined,
      content: form.content.trim(),
      rating: form.rating ? Number(form.rating) : null,
      avatarUrl: form.avatarUrl.trim() || undefined,
      published: form.published,
      displayOrder: Number(form.displayOrder) || 0,
    };
    try {
      if (editing) {
        await adminApi.updateTestimonial(editing.id, payload);
        notify("Testimonial updated.");
      } else {
        await adminApi.createTestimonial(payload);
        notify("Testimonial created.");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteTestimonial(deleteTarget.id);
      notify("Testimonial deleted.");
      setDeleteTarget(null);
      load();
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Testimonials"
        description="Only publish feedback you have permission to use. Never invent client quotes, names or ratings."
        action={
          <Button onClick={openCreate} size="sm">
            <Plus className="h-4 w-4" /> New testimonial
          </Button>
        }
      />

      {error ? <ErrorPanel message={error} onRetry={load} /> : null}

      {loading ? (
        <Spinner label="Loading testimonials" />
      ) : testimonials.length === 0 ? (
        <EmptyState
          icon={<Quote className="h-8 w-8" />}
          title="No testimonials yet"
          description="The public site hides the testimonial section until verified feedback is published."
          action={<Button onClick={openCreate}>Add testimonial</Button>}
        />
      ) : (
        <div className="table-shell">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Testimonial</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Added</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {testimonials.map((testimonial) => (
                  <tr key={testimonial.id}>
                    <td>
                      <p className="font-medium text-white">{testimonial.clientName}</p>
                      <p className="text-xs text-muted">
                        {[testimonial.clientRole, testimonial.clientCompany].filter(Boolean).join(", ") || "—"}
                      </p>
                    </td>
                    <td className="max-w-md">
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted">{testimonial.content}</p>
                    </td>
                    <td className="text-xs text-muted">{testimonial.rating ?? "—"}</td>
                    <td>
                      <Badge tone={testimonial.published ? "success" : "muted"}>
                        {testimonial.published ? "Published" : "Hidden"}
                      </Badge>
                    </td>
                    <td className="text-xs text-muted">{testimonial.displayOrder}</td>
                    <td className="whitespace-nowrap text-xs text-muted">{formatDate(testimonial.createdAt)}</td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(testimonial)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-white/5 hover:text-white"
                          aria-label={`Edit testimonial from ${testimonial.clientName}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(testimonial)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-300"
                          aria-label={`Delete testimonial from ${testimonial.clientName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit testimonial from ${editing.clientName}` : "New testimonial"}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Client name" htmlFor="testimonial-name" required>
              <Input
                id="testimonial-name"
                value={form.clientName}
                onChange={(event) => setForm((current) => ({ ...current, clientName: event.target.value }))}
              />
            </Field>
            <Field label="Role" htmlFor="testimonial-role">
              <Input
                id="testimonial-role"
                value={form.clientRole}
                onChange={(event) => setForm((current) => ({ ...current, clientRole: event.target.value }))}
              />
            </Field>
            <Field label="Company" htmlFor="testimonial-company">
              <Input
                id="testimonial-company"
                value={form.clientCompany}
                onChange={(event) => setForm((current) => ({ ...current, clientCompany: event.target.value }))}
              />
            </Field>
          </div>

          <Field label="Testimonial" htmlFor="testimonial-content" hint="Max 2000 characters. Use the client's own words." required>
            <Textarea
              id="testimonial-content"
              value={form.content}
              maxLength={2000}
              rows={5}
              onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Rating" htmlFor="testimonial-rating" hint="Optional, 1 to 5.">
              <Select
                id="testimonial-rating"
                value={form.rating}
                onChange={(event) => setForm((current) => ({ ...current, rating: event.target.value }))}
              >
                <option value="">No rating</option>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} star{rating === 1 ? "" : "s"}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Display order" htmlFor="testimonial-order">
              <Input
                id="testimonial-order"
                type="number"
                min={0}
                value={form.displayOrder}
                onChange={(event) => setForm((current) => ({ ...current, displayOrder: event.target.value }))}
              />
            </Field>
            <Field label="Avatar URL" htmlFor="testimonial-avatar" hint="Optional.">
              <Input
                id="testimonial-avatar"
                value={form.avatarUrl}
                onChange={(event) => setForm((current) => ({ ...current, avatarUrl: event.target.value }))}
              />
            </Field>
          </div>

          <Checkbox
            label="Published"
            description="Show this testimonial on the public website."
            checked={form.published}
            onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))}
          />

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} loading={saving}>
              {editing ? "Save changes" : "Create testimonial"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete testimonial?"
        message={`This permanently removes the testimonial from ${deleteTarget?.clientName ?? "this client"}.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
