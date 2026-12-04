import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Sparkles } from "lucide-react";
import { publicApi } from "../../lib/publicApi";
import type { Service } from "../../types/api";
import { Seo } from "../../components/Seo";
import { ButtonLink } from "../../components/ui/Button";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { serviceIcon } from "../../lib/icons";
import { useSettings } from "../../context/SettingsContext";
import { SITE_URL } from "../../lib/constants";

export function ServiceDetailPage() {
  const { slug = "" } = useParams();
  const { settings } = useSettings();
  const [service, setService] = useState<Service | null>(null);
  const [others, setOthers] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    Promise.all([publicApi.service(slug), publicApi.services()])
      .then(([current, all]) => {
        setService(current);
        setOthers(all.filter((item) => item.slug !== current.slug).slice(0, 6));
      })
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError("This service could not be loaded right now.");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const jsonLd = useMemo(() => {
    if (!service) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.title,
      description: service.shortDescription,
      url: `${SITE_URL}/services/${service.slug}`,
      provider: {
        "@type": "Organization",
        name: settings.companyName,
        url: SITE_URL,
      },
      areaServed: "Worldwide",
    };
  }, [service, settings.companyName]);

  if (loading) {
    return (
      <div className="container-page py-24">
        <Spinner label="Loading service" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container-page py-24">
        <Seo title={`Service not found | ${settings.companyName}`} path={`/services/${slug}`} noindex />
        <EmptyState
          title="Service not found"
          description="This service may have been renamed or removed. Browse the current catalogue to find what you need."
          action={
            <ButtonLink to="/services">
              <ArrowLeft className="h-4 w-4" /> All services
            </ButtonLink>
          }
        />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="container-page py-24">
        <ErrorPanel message={error || "Service unavailable."} onRetry={load} />
      </div>
    );
  }

  const Icon = serviceIcon(service.icon);
  const paragraphs = (service.detailedInformation || service.description)
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <>
      <Seo
        title={service.seoTitle || `${service.title} | ${settings.companyName}`}
        description={service.seoDescription || service.shortDescription}
        path={`/services/${service.slug}`}
        image={service.imageUrl || undefined}
        jsonLd={jsonLd}
      />

      <section className="relative overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0 bg-grid-fade [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
          aria-hidden="true"
        />
        <div className="container-page relative py-14 sm:py-20">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Link to="/" className="transition hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/services" className="transition hover:text-white">
              Services
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white/70">{service.title}</span>
          </div>

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
            <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-accent shadow-glow">
              <Icon className="h-7 w-7" />
            </span>
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {service.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{service.shortDescription}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_340px]">
          <div>
            {service.imageUrl ? (
              <img
                src={service.imageUrl}
                alt={service.title}
                className="mb-8 w-full rounded-2xl border border-white/10 object-cover"
              />
            ) : null}

            <div className="space-y-5 text-base leading-relaxed text-white/80">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {service.features.length > 0 ? (
              <div className="mt-12">
                <h2 className="font-display text-2xl font-semibold text-white">What the engagement includes</h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex gap-3 rounded-xl border border-line bg-surface/50 p-4 text-sm text-white/85">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {service.benefits.length > 0 ? (
              <div className="mt-12">
                <h2 className="font-display text-2xl font-semibold text-white">Why teams choose this service</h2>
                <ul className="mt-5 space-y-3">
                  {service.benefits.map((benefit) => (
                    <li key={benefit} className="flex gap-3 text-sm leading-relaxed text-white/80">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {service.technologies.length > 0 ? (
              <div className="mt-12">
                <h2 className="font-display text-2xl font-semibold text-white">Technologies</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {service.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/70"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-12 rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 to-surface p-6 sm:p-8">
              <Sparkles className="h-5 w-5 text-accent" />
              <h2 className="mt-3 font-display text-xl font-semibold text-white">Ready to discuss {service.title.toLowerCase()}?</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Share your requirements and current constraints. We will reply with a clear view of scope, approach and
                the next step.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink to="/contact">
                  {service.ctaLabel || "Discuss your project"} <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                {service.ctaUrl ? (
                  <a
                    href={service.ctaUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
                  >
                    Learn more
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-surface/70 p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Other services</h2>
              <ul className="mt-4 space-y-1">
                {others.map((other) => (
                  <li key={other.id}>
                    <Link
                      to={`/services/${other.slug}`}
                      className="group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm text-muted transition hover:bg-white/5 hover:text-white"
                    >
                      {other.title}
                      <ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to="/services" className="mt-3 inline-flex items-center gap-1 px-2.5 text-xs font-semibold text-accent">
                View all services <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="rounded-2xl border border-white/10 bg-ink/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Contact</p>
              {settings.email ? (
                <a href={`mailto:${settings.email}`} className="mt-2 block text-sm text-white transition hover:text-accent">
                  {settings.email}
                </a>
              ) : null}
              {settings.phone ? (
                <a href={`tel:${settings.phone}`} className="mt-1 block text-sm text-white transition hover:text-accent">
                  {settings.phone}
                </a>
              ) : null}
              <ButtonLink to="/contact" variant="secondary" className="mt-4 w-full" size="sm">
                Send an inquiry
              </ButtonLink>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
