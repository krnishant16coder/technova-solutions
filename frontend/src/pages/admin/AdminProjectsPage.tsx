import { FormEvent, useEffect, useState } from "react";
import { FolderKanban, ImagePlus, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import type { Project, ProjectInput, ProjectSummary } from "../../types/api";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog, Modal } from "../../components/ui/Modal";
import { Checkbox, Field, Input, Select, Textarea } from "../../components/ui/Field";
import { ImageUpload } from "../../components/ui/ImageUpload";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { Pagination } from "../../components/ui/Pagination";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../lib/api";
import { listToText, splitList } from "../../lib/utils";

interface ImageRow {
  imageUrl: string;
  altText: string;
  displayOrder: string;
}

interface FormState {
  title: string;
  slug: string;
  summary: string;
  description: string;
  category: string;
  coverImageUrl: string;
  demoUrl: string;
  githubUrl: string;
  technologies: string;
  challenge: string;
  solution: string;
  outcome: string;
  clientDisplayName: string;
  completedYear: string;
  featured: boolean;
  published: boolean;
  displayOrder: string;
  seoTitle: string;
  seoDescription: string;
  images: ImageRow[];
}

const emptyForm: FormState = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  category: "",
  coverImageUrl: "",
  demoUrl: "",
  githubUrl: "",
  technologies: "",
  challenge: "",
  solution: "",
  outcome: "",
  clientDisplayName: "",
  completedYear: String(new Date().getFullYear()),
  featured: false,
  published: false,
  displayOrder: "0",
  seoTitle: "",
  seoDescription: "",
  images: [],
};

function toForm(project: Project): FormState {
  return {
    title: project.title,
    slug: project.slug,
    summary: project.summary,
    description: project.description,
    category: project.category,
    coverImageUrl: project.coverImageUrl ?? "",
    demoUrl: project.demoUrl ?? "",
    githubUrl: project.githubUrl ?? "",
    technologies: listToText(project.technologies),
    challenge: project.challenge ?? "",
    solution: project.solution ?? "",
    outcome: project.outcome ?? "",
    clientDisplayName: project.clientDisplayName ?? "",
    completedYear: project.completedYear ? String(project.completedYear) : "",
    featured: project.featured,
    published: project.published,
    displayOrder: String(project.displayOrder),
    seoTitle: project.seoTitle ?? "",
    seoDescription: project.seoDescription ?? "",
    images: project.images.map((image) => ({
      imageUrl: image.imageUrl,
      altText: image.altText ?? "",
      displayOrder: String(image.displayOrder),
    })),
  };
}

export function AdminProjectsPage() {
  const { notify } = useToast();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [publishedFilter, setPublishedFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    setError("");
    adminApi
      .projects({
        page,
        size: 20,
        q: search || undefined,
        published: publishedFilter === "" ? undefined : publishedFilter === "true",
      })
      .then((result) => {
        setProjects(result.content);
        setTotalPages(result.totalPages);
        setTotal(result.totalElements);
      })
      .catch(() => setError("Projects could not be loaded."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, publishedFilter]);

  const applySearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(0);
    setSearch(searchInput.trim());
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: String(total) });
    setModalOpen(true);
  };

  const openEdit = async (summary: ProjectSummary) => {
    setFormLoading(true);
    setModalOpen(true);
    try {
      const project = await adminApi.project(summary.id);
      setEditing(project);
      setForm(toForm(project));
    } catch (err) {
      notify(getErrorMessage(err), "error");
      setModalOpen(false);
    } finally {
      setFormLoading(false);
    }
  };

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateImage = (index: number, patch: Partial<ImageRow>) => {
    setForm((current) => ({
      ...current,
      images: current.images.map((image, i) => (i === index ? { ...image, ...patch } : image)),
    }));
  };

  const submit = async () => {
    if (!form.title.trim() || !form.summary.trim() || !form.description.trim() || !form.category.trim()) {
      notify("Title, summary, description and category are required.", "error");
      return;
    }
    setSaving(true);
    const payload: ProjectInput = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      summary: form.summary.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      coverImageUrl: form.coverImageUrl.trim() || undefined,
      demoUrl: form.demoUrl.trim() || undefined,
      githubUrl: form.githubUrl.trim() || undefined,
      technologies: splitList(form.technologies),
      challenge: form.challenge.trim() || undefined,
      solution: form.solution.trim() || undefined,
      outcome: form.outcome.trim() || undefined,
      clientDisplayName: form.clientDisplayName.trim() || undefined,
      completedYear: form.completedYear ? Number(form.completedYear) : null,
      featured: form.featured,
      published: form.published,
      displayOrder: Number(form.displayOrder) || 0,
      seoTitle: form.seoTitle.trim() || undefined,
      seoDescription: form.seoDescription.trim() || undefined,
      images: form.images
        .filter((image) => image.imageUrl.trim())
        .map((image, index) => ({
          imageUrl: image.imageUrl.trim(),
          altText: image.altText.trim() || undefined,
          displayOrder: Number(image.displayOrder) || index,
        })),
    };
    try {
      if (editing) {
        await adminApi.updateProject(editing.id, payload);
        notify("Project updated.");
      } else {
        await adminApi.createProject(payload);
        notify("Project created.");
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
      await adminApi.deleteProject(deleteTarget.id);
      notify("Project deleted.");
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
        title="Portfolio"
        description="Publish verified case studies only. Draft projects remain hidden from the public site."
        action={
          <Button onClick={openCreate} size="sm">
            <Plus className="h-4 w-4" /> New project
          </Button>
        }
      />

      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <form onSubmit={applySearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search projects"
              aria-label="Search projects"
              className="w-full rounded-lg border border-white/10 bg-ink/70 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-muted/50 outline-none focus:border-primary"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <Select
          value={publishedFilter}
          onChange={(event) => {
            setPublishedFilter(event.target.value);
            setPage(0);
          }}
          aria-label="Filter by publish state"
          className="sm:w-44"
        >
          <option value="">All projects</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </Select>
      </div>

      {error ? <ErrorPanel message={error} onRetry={load} /> : null}

      {loading ? (
        <Spinner label="Loading projects" />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-8 w-8" />}
          title={search ? "No projects match this search" : "No projects yet"}
          description="Add case studies only when the work is complete and the client is comfortable with the details being public."
          action={<Button onClick={openCreate}>Create project</Button>}
        />
      ) : (
        <div className="table-shell">
          <div className="border-b border-white/10 px-4 py-3 text-xs text-muted">
            {total} {total === 1 ? "project" : "projects"}
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th>Year</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <p className="font-medium text-white">{project.title}</p>
                      <p className="font-mono text-[11px] text-muted">/{project.slug}</p>
                    </td>
                    <td className="text-xs text-muted">{project.category}</td>
                    <td>
                      <Badge tone={project.published ? "success" : "muted"}>
                        {project.published ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="text-xs text-muted">{project.featured ? "Yes" : "—"}</td>
                    <td className="text-xs text-muted">{project.completedYear ?? "—"}</td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => void openEdit(project)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-white/5 hover:text-white"
                          aria-label={`Edit ${project.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(project)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-300"
                          aria-label={`Delete ${project.title}`}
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
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.title}` : "New project"}
        description="Only published projects appear in the public portfolio."
        size="xl"
      >
        {formLoading ? (
          <Spinner label="Loading project" />
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" htmlFor="project-title" required>
                <Input id="project-title" value={form.title} onChange={(event) => update("title", event.target.value)} />
              </Field>
              <Field label="Slug" htmlFor="project-slug" hint="Leave blank to generate from the title.">
                <Input id="project-slug" value={form.slug} onChange={(event) => update("slug", event.target.value)} />
              </Field>
            </div>

            <Field label="Summary" htmlFor="project-summary" hint="Shown on cards and in search results (max 600)." required>
              <Textarea
                id="project-summary"
                value={form.summary}
                maxLength={600}
                rows={2}
                onChange={(event) => update("summary", event.target.value)}
              />
            </Field>

            <Field label="Description" htmlFor="project-description" hint="Overview of the project. Separate paragraphs with a blank line." required>
              <Textarea
                id="project-description"
                value={form.description}
                rows={5}
                onChange={(event) => update("description", event.target.value)}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Category" htmlFor="project-category" hint="e.g. Web application" required>
                <Input
                  id="project-category"
                  value={form.category}
                  onChange={(event) => update("category", event.target.value)}
                />
              </Field>
              <Field label="Completed year" htmlFor="project-year">
                <Input
                  id="project-year"
                  type="number"
                  min={1980}
                  max={2100}
                  value={form.completedYear}
                  onChange={(event) => update("completedYear", event.target.value)}
                />
              </Field>
              <Field label="Display order" htmlFor="project-order">
                <Input
                  id="project-order"
                  type="number"
                  min={0}
                  value={form.displayOrder}
                  onChange={(event) => update("displayOrder", event.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Client display name" htmlFor="project-client" hint="Only use a name the client has approved.">
                <Input
                  id="project-client"
                  value={form.clientDisplayName}
                  onChange={(event) => update("clientDisplayName", event.target.value)}
                />
              </Field>
              <Field label="Technologies" htmlFor="project-technologies" hint="One per line or comma separated.">
                <Textarea
                  id="project-technologies"
                  value={form.technologies}
                  rows={3}
                  onChange={(event) => update("technologies", event.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Demo URL" htmlFor="project-demo">
                <Input id="project-demo" value={form.demoUrl} onChange={(event) => update("demoUrl", event.target.value)} />
              </Field>
              <Field label="Source URL" htmlFor="project-source">
                <Input
                  id="project-source"
                  value={form.githubUrl}
                  onChange={(event) => update("githubUrl", event.target.value)}
                />
              </Field>
            </div>

            <ImageUpload
              label="Cover image"
              value={form.coverImageUrl}
              onChange={(url) => update("coverImageUrl", url)}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="The challenge" htmlFor="project-challenge">
                <Textarea
                  id="project-challenge"
                  value={form.challenge}
                  rows={4}
                  onChange={(event) => update("challenge", event.target.value)}
                />
              </Field>
              <Field label="Our approach" htmlFor="project-solution">
                <Textarea
                  id="project-solution"
                  value={form.solution}
                  rows={4}
                  onChange={(event) => update("solution", event.target.value)}
                />
              </Field>
              <Field label="The outcome" htmlFor="project-outcome">
                <Textarea
                  id="project-outcome"
                  value={form.outcome}
                  rows={4}
                  onChange={(event) => update("outcome", event.target.value)}
                />
              </Field>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Gallery images</p>
                <button
                  type="button"
                  onClick={() =>
                    update("images", [...form.images, { imageUrl: "", altText: "", displayOrder: String(form.images.length) }])
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-white"
                >
                  <ImagePlus className="h-3.5 w-3.5" /> Add image
                </button>
              </div>
              {form.images.length === 0 ? (
                <p className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-xs text-muted">
                  No gallery images. Add images after uploading them, or paste image URLs.
                </p>
              ) : (
                <div className="space-y-2">
                  {form.images.map((image, index) => (
                    <div key={index} className="grid gap-2 rounded-lg border border-white/10 bg-white/[0.02] p-3 sm:grid-cols-[1fr_1fr_80px_auto]">
                      <Input
                        placeholder="Image URL"
                        value={image.imageUrl}
                        onChange={(event) => updateImage(index, { imageUrl: event.target.value })}
                        aria-label={`Gallery image ${index + 1} URL`}
                      />
                      <Input
                        placeholder="Alt text"
                        value={image.altText}
                        onChange={(event) => updateImage(index, { altText: event.target.value })}
                        aria-label={`Gallery image ${index + 1} alt text`}
                      />
                      <Input
                        type="number"
                        min={0}
                        value={image.displayOrder}
                        onChange={(event) => updateImage(index, { displayOrder: event.target.value })}
                        aria-label={`Gallery image ${index + 1} order`}
                      />
                      <button
                        type="button"
                        onClick={() => update("images", form.images.filter((_, i) => i !== index))}
                        className="inline-flex items-center justify-center rounded-lg border border-white/10 px-2 text-muted transition hover:text-red-300"
                        aria-label={`Remove gallery image ${index + 1}`}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="SEO title" htmlFor="project-seo-title">
                <Input
                  id="project-seo-title"
                  value={form.seoTitle}
                  maxLength={160}
                  onChange={(event) => update("seoTitle", event.target.value)}
                />
              </Field>
              <Field label="SEO description" htmlFor="project-seo-description">
                <Input
                  id="project-seo-description"
                  value={form.seoDescription}
                  maxLength={320}
                  onChange={(event) => update("seoDescription", event.target.value)}
                />
              </Field>
            </div>

            <div className="flex flex-wrap gap-6">
              <Checkbox
                label="Published"
                description="Visible in the public portfolio."
                checked={form.published}
                onChange={(event) => update("published", event.target.checked)}
              />
              <Checkbox
                label="Featured"
                description="Eligible for the home page selection."
                checked={form.featured}
                onChange={(event) => update("featured", event.target.checked)}
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
              <Button variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submit} loading={saving}>
                {editing ? "Save changes" : "Create project"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project?"
        message={`Deleting “${deleteTarget?.title ?? ""}” also removes its gallery images. This cannot be undone.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
