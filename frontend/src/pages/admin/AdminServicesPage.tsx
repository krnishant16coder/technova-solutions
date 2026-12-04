import { useEffect, useState } from "react";
import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import type { Service, ServiceInput } from "../../types/api";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog, Modal } from "../../components/ui/Modal";
import { Checkbox, Field, Input, Select, Textarea } from "../../components/ui/Field";
import { ImageUpload } from "../../components/ui/ImageUpload";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../lib/api";
import { listToText, splitList } from "../../lib/utils";

const iconOptions = [
  "Globe",
  "Code2",
  "BrainCircuit",
  "Smartphone",
  "Cloud",
  "Coffee",
  "Layers",
  "Rocket",
  "Plug",
  "LifeBuoy",
];

interface FormState {
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  detailedInformation: string;
  icon: string;
  imageUrl: string;
  features: string;
  technologies: string;
  benefits: string;
  seoTitle: string;
  seoDescription: string;
  ctaLabel: string;
  ctaUrl: string;
  published: boolean;
  displayOrder: string;
}

const emptyForm: FormState = {
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  detailedInformation: "",
  icon: "Sparkles",
  imageUrl: "",
  features: "",
  technologies: "",
  benefits: "",
  seoTitle: "",
  seoDescription: "",
  ctaLabel: "Discuss your project",
  ctaUrl: "",
  published: true,
  displayOrder: "0",
};

function toForm(service: Service): FormState {
  return {
    title: service.title,
    slug: service.slug,
    shortDescription: service.shortDescription,
    description: service.description,
    detailedInformation: service.detailedInformation ?? "",
    icon: service.icon ?? "Sparkles",
    imageUrl: service.imageUrl ?? "",
    features: listToText(service.features),
    technologies: listToText(service.technologies),
    benefits: listToText(service.benefits),
    seoTitle: service.seoTitle ?? "",
    seoDescription: service.seoDescription ?? "",
    ctaLabel: service.ctaLabel ?? "",
    ctaUrl: service.ctaUrl ?? "",
    published: service.published,
    displayOrder: String(service.displayOrder),
  };
}

export function AdminServicesPage() {
  const { notify } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    setError("");
    adminApi
      .services()
      .then(setServices)
      .catch(() => setError("Services could not be loaded."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: String(services.length) });
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditing(service);
    setForm(toForm(service));
    setModalOpen(true);
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async () => {
    if (!form.title.trim() || !form.shortDescription.trim() || !form.description.trim()) {
      notify("Title, short description and description are required.", "error");
      return;
    }
    setSaving(true);
    const payload: ServiceInput = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      detailedInformation: form.detailedInformation.trim() || undefined,
      icon: form.icon || undefined,
      imageUrl: form.imageUrl.trim() || undefined,
      features: splitList(form.features),
      technologies: splitList(form.technologies),
      benefits: splitList(form.benefits),
      seoTitle: form.seoTitle.trim() || undefined,
      seoDescription: form.seoDescription.trim() || undefined,
      ctaLabel: form.ctaLabel.trim() || undefined,
      ctaUrl: form.ctaUrl.trim() || undefined,
      published: form.published,
      displayOrder: Number(form.displayOrder) || 0,
    };
    try {
      if (editing) {
        await adminApi.updateService(editing.id, payload);
        notify("Service updated.");
      } else {
        await adminApi.createService(payload);
        notify("Service created.");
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
      await adminApi.deleteService(deleteTarget.id);
      notify("Service deleted.");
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
        title="Services"
        description="The public service catalogue is generated from these records. Order controls the display sequence."
        action={
          <Button onClick={openCreate} size="sm">
            <Plus className="h-4 w-4" /> New service
          </Button>
        }
      />

      {error ? <ErrorPanel message={error} onRetry={load} /> : null}

      {loading ? (
        <Spinner label="Loading services" />
      ) : services.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-8 w-8" />}
          title="No services yet"
          description="Create the first service to populate the public catalogue."
          action={<Button onClick={openCreate}>Create service</Button>}
        />
      ) : (
        <div className="table-shell">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Technologies</th>
                  <th>Updated</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id}>
                    <td className="text-xs text-muted">{service.displayOrder}</td>
                    <td>
                      <p className="font-medium text-white">{service.title}</p>
                      <p className="font-mono text-[11px] text-muted">/{service.slug}</p>
                    </td>
                    <td>
                      <Badge tone={service.published ? "success" : "muted"}>
                        {service.published ? "Published" : "Hidden"}
                      </Badge>
                    </td>
                    <td className="max-w-[240px] text-xs text-muted">{service.technologies.slice(0, 4).join(", ") || "—"}</td>
                    <td className="whitespace-nowrap text-xs text-muted">
                      {new Date(service.updatedAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(service)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-white/5 hover:text-white"
                          aria-label={`Edit ${service.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(service)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-300"
                          aria-label={`Delete ${service.title}`}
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
        title={editing ? `Edit ${editing.title}` : "New service"}
        description="Changes are visible on the public website immediately when published."
        size="xl"
      >
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" htmlFor="service-title" required>
              <Input id="service-title" value={form.title} onChange={(event) => update("title", event.target.value)} />
            </Field>
            <Field label="Slug" htmlFor="service-slug" hint="Leave blank to generate from the title.">
              <Input id="service-slug" value={form.slug} onChange={(event) => update("slug", event.target.value)} />
            </Field>
          </div>

          <Field label="Short description" htmlFor="service-short" hint="Shown on cards and in search results (max 500)." required>
            <Textarea
              id="service-short"
              value={form.shortDescription}
              maxLength={500}
              rows={2}
              onChange={(event) => update("shortDescription", event.target.value)}
            />
          </Field>

          <Field label="Description" htmlFor="service-description" hint="Main body copy. Separate paragraphs with a blank line." required>
            <Textarea
              id="service-description"
              value={form.description}
              rows={5}
              onChange={(event) => update("description", event.target.value)}
            />
          </Field>

          <Field label="Detailed information" htmlFor="service-detailed" hint="Optional long-form content for the detail page.">
            <Textarea
              id="service-detailed"
              value={form.detailedInformation}
              rows={4}
              onChange={(event) => update("detailedInformation", event.target.value)}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Icon" htmlFor="service-icon">
              <Select id="service-icon" value={form.icon} onChange={(event) => update("icon", event.target.value)}>
                {iconOptions.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Display order" htmlFor="service-order" hint="Lower numbers appear first.">
              <Input
                id="service-order"
                type="number"
                min={0}
                value={form.displayOrder}
                onChange={(event) => update("displayOrder", event.target.value)}
              />
            </Field>
          </div>

          <ImageUpload
            label="Service image"
            value={form.imageUrl}
            onChange={(url) => update("imageUrl", url)}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Features" htmlFor="service-features" hint="One per line.">
              <Textarea
                id="service-features"
                value={form.features}
                rows={4}
                onChange={(event) => update("features", event.target.value)}
              />
            </Field>
            <Field label="Technologies" htmlFor="service-technologies" hint="One per line.">
              <Textarea
                id="service-technologies"
                value={form.technologies}
                rows={4}
                onChange={(event) => update("technologies", event.target.value)}
              />
            </Field>
            <Field label="Benefits" htmlFor="service-benefits" hint="One per line.">
              <Textarea
                id="service-benefits"
                value={form.benefits}
                rows={4}
                onChange={(event) => update("benefits", event.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="SEO title" htmlFor="service-seo-title" hint="Max 160 characters.">
              <Input
                id="service-seo-title"
                value={form.seoTitle}
                maxLength={160}
                onChange={(event) => update("seoTitle", event.target.value)}
              />
            </Field>
            <Field label="SEO description" htmlFor="service-seo-description" hint="Max 320 characters.">
              <Input
                id="service-seo-description"
                value={form.seoDescription}
                maxLength={320}
                onChange={(event) => update("seoDescription", event.target.value)}
              />
            </Field>
            <Field label="CTA label" htmlFor="service-cta-label">
              <Input id="service-cta-label" value={form.ctaLabel} onChange={(event) => update("ctaLabel", event.target.value)} />
            </Field>
            <Field label="CTA URL" htmlFor="service-cta-url" hint="Optional external link.">
              <Input id="service-cta-url" value={form.ctaUrl} onChange={(event) => update("ctaUrl", event.target.value)} />
            </Field>
          </div>

          <Checkbox
            label="Published"
            description="Unpublished services are hidden from the public catalogue."
            checked={form.published}
            onChange={(event) => update("published", event.target.checked)}
          />

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} loading={saving}>
              {editing ? "Save changes" : "Create service"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete service?"
        message={`Deleting “${deleteTarget?.title ?? ""}” removes it from the public site. Existing inquiries keep their service title history.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
