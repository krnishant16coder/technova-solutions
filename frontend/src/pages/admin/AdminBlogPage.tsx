import { FormEvent, useEffect, useState } from "react";
import { FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import type { BlogPost, BlogPostInput, BlogPostSummary, BlogStatus, Category } from "../../types/api";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { Badge, statusTone } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog, Modal } from "../../components/ui/Modal";
import { Checkbox, Field, Input, Select, Textarea } from "../../components/ui/Field";
import { ImageUpload } from "../../components/ui/ImageUpload";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { Pagination } from "../../components/ui/Pagination";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../lib/api";
import { STATUS_LABELS } from "../../lib/constants";
import { formatDate, listToText, splitList } from "../../lib/utils";

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string;
  categoryId: string;
  authorName: string;
  authorRole: string;
  authorAvatarUrl: string;
  status: BlogStatus;
  publishedAt: string;
  readingMinutes: string;
  tags: string;
  seoTitle: string;
  seoDescription: string;
  featured: boolean;
}

const emptyForm: FormState = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImageUrl: "",
  categoryId: "",
  authorName: "",
  authorRole: "",
  authorAvatarUrl: "",
  status: "DRAFT",
  publishedAt: "",
  readingMinutes: "",
  tags: "",
  seoTitle: "",
  seoDescription: "",
  featured: false,
};

function toLocalInput(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

function toForm(post: BlogPost): FormState {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    coverImageUrl: post.coverImageUrl ?? "",
    categoryId: post.category?.id ?? "",
    authorName: post.authorName,
    authorRole: post.authorRole ?? "",
    authorAvatarUrl: post.authorAvatarUrl ?? "",
    status: post.status,
    publishedAt: toLocalInput(post.publishedAt),
    readingMinutes: post.readingMinutes ? String(post.readingMinutes) : "",
    tags: listToText(post.tags),
    seoTitle: post.seoTitle ?? "",
    seoDescription: post.seoDescription ?? "",
    featured: post.featured,
  };
}

export function AdminBlogPage() {
  const { notify } = useToast();
  const [posts, setPosts] = useState<BlogPostSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BlogPostSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    setError("");
    adminApi
      .posts({ page, size: 20, q: search || undefined, status: statusFilter || undefined })
      .then((result) => {
        setPosts(result.content);
        setTotalPages(result.totalPages);
        setTotal(result.totalElements);
      })
      .catch(() => setError("Articles could not be loaded."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    adminApi.categories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, statusFilter]);

  const applySearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(0);
    setSearch(searchInput.trim());
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, authorName: "" });
    setModalOpen(true);
  };

  const openEdit = async (summary: BlogPostSummary) => {
    setFormLoading(true);
    setModalOpen(true);
    try {
      const post = await adminApi.post(summary.id);
      setEditing(post);
      setForm(toForm(post));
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

  const submit = async () => {
    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim() || !form.authorName.trim()) {
      notify("Title, excerpt, content and author name are required.", "error");
      return;
    }
    setSaving(true);
    const payload: BlogPostInput = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      excerpt: form.excerpt.trim(),
      content: form.content,
      coverImageUrl: form.coverImageUrl.trim() || undefined,
      categoryId: form.categoryId || null,
      authorName: form.authorName.trim(),
      authorRole: form.authorRole.trim() || undefined,
      authorAvatarUrl: form.authorAvatarUrl.trim() || undefined,
      status: form.status,
      publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
      readingMinutes: form.readingMinutes ? Number(form.readingMinutes) : null,
      tags: splitList(form.tags),
      seoTitle: form.seoTitle.trim() || undefined,
      seoDescription: form.seoDescription.trim() || undefined,
      featured: form.featured,
    };
    try {
      if (editing) {
        await adminApi.updatePost(editing.id, payload);
        notify("Article updated.");
      } else {
        await adminApi.createPost(payload);
        notify("Article created.");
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
      await adminApi.deletePost(deleteTarget.id);
      notify("Article deleted.");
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
        title="Blog"
        description="Write and publish articles. Drafts are only visible in the admin dashboard."
        action={
          <Button onClick={openCreate} size="sm">
            <Plus className="h-4 w-4" /> New article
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
              placeholder="Search articles"
              aria-label="Search articles"
              className="w-full rounded-lg border border-white/10 bg-ink/70 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-muted/50 outline-none focus:border-primary"
            />
          </div>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <Select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(0);
          }}
          aria-label="Filter by status"
          className="sm:w-44"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
        </Select>
      </div>

      {error ? <ErrorPanel message={error} onRetry={load} /> : null}

      {loading ? (
        <Spinner label="Loading articles" />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title={search || statusFilter ? "No articles match these filters" : "No articles yet"}
          description="Publish articles when there is something useful and verified to share."
          action={<Button onClick={openCreate}>Write an article</Button>}
        />
      ) : (
        <div className="table-shell">
          <div className="border-b border-white/10 px-4 py-3 text-xs text-muted">
            {total} {total === 1 ? "article" : "articles"}
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Published</th>
                  <th>Author</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <p className="max-w-sm truncate font-medium text-white">{post.title}</p>
                      <p className="font-mono text-[11px] text-muted">/{post.slug}</p>
                    </td>
                    <td className="text-xs text-muted">{post.category?.name ?? "—"}</td>
                    <td>
                      <Badge tone={statusTone(post.status)}>{STATUS_LABELS[post.status]}</Badge>
                    </td>
                    <td className="whitespace-nowrap text-xs text-muted">
                      {post.publishedAt ? formatDate(post.publishedAt) : "—"}
                    </td>
                    <td className="text-xs text-muted">{post.authorName}</td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => void openEdit(post)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-white/5 hover:text-white"
                          aria-label={`Edit ${post.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-300"
                          aria-label={`Delete ${post.title}`}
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
        title={editing ? `Edit ${editing.title}` : "New article"}
        description="Content supports simple Markdown-style headings, lists, quotes and fenced code."
        size="xl"
      >
        {formLoading ? (
          <Spinner label="Loading article" />
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" htmlFor="post-title" required>
                <Input id="post-title" value={form.title} onChange={(event) => update("title", event.target.value)} />
              </Field>
              <Field label="Slug" htmlFor="post-slug" hint="Leave blank to generate from the title.">
                <Input id="post-slug" value={form.slug} onChange={(event) => update("slug", event.target.value)} />
              </Field>
            </div>

            <Field label="Excerpt" htmlFor="post-excerpt" hint="Shown on cards and in search results (max 600)." required>
              <Textarea
                id="post-excerpt"
                value={form.excerpt}
                maxLength={600}
                rows={2}
                onChange={(event) => update("excerpt", event.target.value)}
              />
            </Field>

            <Field label="Content" htmlFor="post-content" hint="Plain text with optional Markdown-style formatting." required>
              <Textarea
                id="post-content"
                value={form.content}
                rows={12}
                className="font-mono text-xs"
                onChange={(event) => update("content", event.target.value)}
              />
            </Field>

            <ImageUpload
              label="Cover image"
              value={form.coverImageUrl}
              onChange={(url) => update("coverImageUrl", url)}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Category" htmlFor="post-category">
                <Select
                  id="post-category"
                  value={form.categoryId}
                  onChange={(event) => update("categoryId", event.target.value)}
                >
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Status" htmlFor="post-status" required>
                <Select
                  id="post-status"
                  value={form.status}
                  onChange={(event) => update("status", event.target.value as BlogStatus)}
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                </Select>
              </Field>
              <Field label="Publish date" htmlFor="post-published-at" hint="Local time. Leave blank to use the save time.">
                <Input
                  id="post-published-at"
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(event) => update("publishedAt", event.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Author name" htmlFor="post-author" required>
                <Input
                  id="post-author"
                  value={form.authorName}
                  onChange={(event) => update("authorName", event.target.value)}
                />
              </Field>
              <Field label="Author role" htmlFor="post-author-role">
                <Input
                  id="post-author-role"
                  value={form.authorRole}
                  onChange={(event) => update("authorRole", event.target.value)}
                />
              </Field>
              <Field label="Reading minutes" htmlFor="post-reading">
                <Input
                  id="post-reading"
                  type="number"
                  min={1}
                  max={180}
                  value={form.readingMinutes}
                  onChange={(event) => update("readingMinutes", event.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tags" htmlFor="post-tags" hint="One per line or comma separated.">
                <Textarea
                  id="post-tags"
                  value={form.tags}
                  rows={3}
                  onChange={(event) => update("tags", event.target.value)}
                />
              </Field>
              <Field label="Author avatar URL" htmlFor="post-avatar">
                <Input
                  id="post-avatar"
                  value={form.authorAvatarUrl}
                  onChange={(event) => update("authorAvatarUrl", event.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="SEO title" htmlFor="post-seo-title">
                <Input
                  id="post-seo-title"
                  value={form.seoTitle}
                  maxLength={160}
                  onChange={(event) => update("seoTitle", event.target.value)}
                />
              </Field>
              <Field label="SEO description" htmlFor="post-seo-description">
                <Input
                  id="post-seo-description"
                  value={form.seoDescription}
                  maxLength={320}
                  onChange={(event) => update("seoDescription", event.target.value)}
                />
              </Field>
            </div>

            <Checkbox
              label="Featured"
              description="Eligible for the featured articles strip on the home page."
              checked={form.featured}
              onChange={(event) => update("featured", event.target.checked)}
            />

            <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
              <Button variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submit} loading={saving}>
                {editing ? "Save changes" : "Create article"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete article?"
        message={`Deleting “${deleteTarget?.title ?? ""}” removes it permanently, including from public search results.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
