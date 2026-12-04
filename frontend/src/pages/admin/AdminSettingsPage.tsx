import { useEffect, useState } from "react";
import { Save, Settings as SettingsIcon, ShieldAlert } from "lucide-react";
import { adminApi } from "../../lib/adminApi";
import { AdminPageHeader } from "../../components/admin/AdminPageHeader";
import { Button } from "../../components/ui/Button";
import { Field, Input, Textarea } from "../../components/ui/Field";
import { ImageUpload } from "../../components/ui/ImageUpload";
import { ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../lib/api";

const defaults: Record<string, string> = {
  "company.name": "",
  "company.legalName": "",
  "company.tagline": "",
  "company.email": "",
  "company.phone": "",
  "company.whatsapp": "",
  "company.address": "",
  "company.logoUrl": "",
  "company.faviconUrl": "",
  "social.linkedin": "",
  "social.github": "",
  "social.twitter": "",
  "social.instagram": "",
  "social.youtube": "",
  "footer.about": "",
  "footer.copyright": "",
  "seo.defaultTitle": "",
  "seo.defaultDescription": "",
  "seo.ogImageUrl": "",
  "contact.businessHours": "",
  "legal.lastUpdated": "",
};

export function AdminSettingsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const { refresh } = useSettings();
  const [values, setValues] = useState<Record<string, string>>(defaults);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const load = () => {
    setLoading(true);
    setError("");
    adminApi
      .settings()
      .then((result) => setValues({ ...defaults, ...result.settings }))
      .catch(() => setError("Settings could not be loaded."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const update = (key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    try {
      const payload: Record<string, string> = {};
      Object.keys(defaults).forEach((key) => {
        payload[key] = values[key] ?? "";
      });
      await adminApi.updateSettings(payload);
      await refresh();
      notify("Website settings saved.");
    } catch (err) {
      notify(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div>
        <AdminPageHeader title="Website settings" description="Brand, contact and SEO configuration used across the public site." />
        <Spinner label="Loading settings" />
      </div>
    );
  }

  return (
    <div>
      <AdminPageHeader
        title="Website settings"
        description="Brand, contact and SEO configuration used across the public site. Changes take effect on the next page load."
        action={
          isSuperAdmin ? (
            <Button onClick={save} loading={saving} size="sm">
              <Save className="h-4 w-4" /> Save settings
            </Button>
          ) : undefined
        }
      />

      {error ? <ErrorPanel message={error} onRetry={load} /> : null}

      {!isSuperAdmin ? (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          Settings are read-only for the ADMIN role. Only a SUPER_ADMIN can change website configuration.
        </div>
      ) : null}

      <div className="space-y-6">
        <section className="rounded-2xl border border-line bg-surface/70 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
            <SettingsIcon className="h-4 w-4 text-accent" /> Company
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Company name" htmlFor="company-name" required>
              <Input
                id="company-name"
                value={values["company.name"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("company.name", event.target.value)}
              />
            </Field>
            <Field label="Legal name" htmlFor="company-legal" hint="Used in the footer and legal pages.">
              <Input
                id="company-legal"
                value={values["company.legalName"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("company.legalName", event.target.value)}
              />
            </Field>
            <Field label="Tagline" htmlFor="company-tagline">
              <Input
                id="company-tagline"
                value={values["company.tagline"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("company.tagline", event.target.value)}
              />
            </Field>
            <Field label="Email" htmlFor="company-email">
              <Input
                id="company-email"
                type="email"
                value={values["company.email"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("company.email", event.target.value)}
              />
            </Field>
            <Field label="Phone" htmlFor="company-phone">
              <Input
                id="company-phone"
                value={values["company.phone"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("company.phone", event.target.value)}
              />
            </Field>
            <Field label="WhatsApp" htmlFor="company-whatsapp">
              <Input
                id="company-whatsapp"
                value={values["company.whatsapp"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("company.whatsapp", event.target.value)}
              />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Address" htmlFor="company-address" hint="Line breaks are preserved in the footer and contact page.">
              <Textarea
                id="company-address"
                rows={3}
                value={values["company.address"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("company.address", event.target.value)}
              />
            </Field>
          </div>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <ImageUpload
              label="Logo"
              aspect="aspect-square max-w-[160px]"
              value={values["company.logoUrl"]}
              onChange={(url) => update("company.logoUrl", url)}
            />
            <ImageUpload
              label="Favicon"
              aspect="aspect-square max-w-[160px]"
              value={values["company.faviconUrl"]}
              onChange={(url) => update("company.faviconUrl", url)}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface/70 p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-white">Social profiles</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              ["social.linkedin", "LinkedIn"],
              ["social.github", "GitHub"],
              ["social.twitter", "X / Twitter"],
              ["social.instagram", "Instagram"],
              ["social.youtube", "YouTube"],
            ].map(([key, label]) => (
              <Field key={key} label={label} htmlFor={key}>
                <Input
                  id={key}
                  value={values[key]}
                  placeholder="https://"
                  disabled={!isSuperAdmin}
                  onChange={(event) => update(key, event.target.value)}
                />
              </Field>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface/70 p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-white">Footer</h2>
          <div className="mt-5 space-y-4">
            <Field label="About text" htmlFor="footer-about">
              <Textarea
                id="footer-about"
                rows={3}
                value={values["footer.about"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("footer.about", event.target.value)}
              />
            </Field>
            <Field label="Copyright note" htmlFor="footer-copyright" hint="Displayed after the year and company name.">
              <Input
                id="footer-copyright"
                value={values["footer.copyright"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("footer.copyright", event.target.value)}
              />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface/70 p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-white">SEO defaults</h2>
          <div className="mt-5 space-y-4">
            <Field label="Default title" htmlFor="seo-title" hint="Used on the home page and as a fallback.">
              <Input
                id="seo-title"
                value={values["seo.defaultTitle"]}
                maxLength={160}
                disabled={!isSuperAdmin}
                onChange={(event) => update("seo.defaultTitle", event.target.value)}
              />
            </Field>
            <Field label="Default description" htmlFor="seo-description">
              <Textarea
                id="seo-description"
                rows={3}
                value={values["seo.defaultDescription"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("seo.defaultDescription", event.target.value)}
              />
            </Field>
            <ImageUpload
              label="Default social sharing image"
              value={values["seo.ogImageUrl"]}
              onChange={(url) => update("seo.ogImageUrl", url)}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface/70 p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-white">Contact and legal</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Business hours" htmlFor="business-hours">
              <Input
                id="business-hours"
                value={values["contact.businessHours"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("contact.businessHours", event.target.value)}
              />
            </Field>
            <Field label="Legal last updated" htmlFor="legal-updated" hint="Use YYYY-MM-DD.">
              <Input
                id="legal-updated"
                value={values["legal.lastUpdated"]}
                disabled={!isSuperAdmin}
                onChange={(event) => update("legal.lastUpdated", event.target.value)}
              />
            </Field>
          </div>
        </section>

        {isSuperAdmin ? (
          <div className="flex justify-end">
            <Button onClick={save} loading={saving}>
              <Save className="h-4 w-4" /> Save settings
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
