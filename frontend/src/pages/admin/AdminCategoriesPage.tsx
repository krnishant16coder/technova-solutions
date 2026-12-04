import { useEffect, useState } from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import type { Category } from "../../types/api";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { Button } from "../../components/ui/Button";
import { ConfirmDialog, Modal } from "../../components/ui/Modal";
import { Field, Input, Textarea } from "../../components/ui/Field";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../lib/api";

interface FormState {
  name: string;
  slug: string;
  description: string;
}

const emptyForm: FormState = { name: "", slug: "", description: "" };

export function AdminCategoriesPage() {
  const { notify } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    setError("");
    adminApi
      .categories()
      .then(setCategories)
      .catch(() => setError("Categories could not be loaded."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({ name: category.name, slug: category.slug, description: category.description ?? "" });
    setModalOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim()) {
      notify("Category name is required.", "error");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      description: form.description.trim() || undefined,
    };
    try {
      if (editing) {
        await adminApi.updateCategory(editing.id, payload);
        notify("Category updated.");
      } else {
        await adminApi.createCategory(payload);
        notify("Category created.");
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
      await adminApi.deleteCategory(deleteTarget.id);
      notify("Category deleted.");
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
        title="Blog categories"
        description="Categories help readers browse related articles. A category that still has articles cannot be deleted."
        action={
          <Button onClick={openCreate} size="sm">
            <Plus className="h-4 w-4" /> New category
          </Button>
        }
      />

      {error ? <ErrorPanel message={error} onRetry={load} /> : null}

      {loading ? (
        <Spinner label="Loading categories" />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<Tags className="h-8 w-8" />}
          title="No categories yet"
          description="Create a category before publishing articles that need one."
          action={<Button onClick={openCreate}>Create category</Button>}
        />
      ) : (
        <div className="table-shell">
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Description</th>
                  <th>Articles</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="font-medium text-white">{category.name}</td>
                    <td className="font-mono text-xs text-muted">/{category.slug}</td>
                    <td className="max-w-md text-xs text-muted">{category.description || "—"}</td>
                    <td className="text-xs text-muted">{category.publishedPosts}</td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-white/5 hover:text-white"
                          aria-label={`Edit ${category.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(category)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-red-500/10 hover:text-red-300"
                          aria-label={`Delete ${category.name}`}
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
        title={editing ? `Edit ${editing.name}` : "New category"}
        size="md"
      >
        <div className="space-y-4">
          <Field label="Name" htmlFor="category-name" required>
            <Input
              id="category-name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </Field>
          <Field label="Slug" htmlFor="category-slug" hint="Leave blank to generate from the name.">
            <Input
              id="category-slug"
              value={form.slug}
              onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
            />
          </Field>
          <Field label="Description" htmlFor="category-description" hint="Optional. Max 500 characters.">
            <Textarea
              id="category-description"
              value={form.description}
              maxLength={500}
              rows={3}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>
          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} loading={saving}>
              {editing ? "Save changes" : "Create category"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        message={`“${deleteTarget?.name ?? ""}” can only be deleted when no articles use it. This cannot be undone.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </div>
  );
}
