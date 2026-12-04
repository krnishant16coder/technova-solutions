import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink, Github } from "lucide-react";
import { publicApi } from "../../lib/publicApi";
import type { Project } from "../../types/api";
import { Seo } from "../../components/Seo";
import { ButtonLink } from "../../components/ui/Button";
import { EmptyState, ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { ProjectCard } from "../../components/public/ProjectCard";
import { CTASection } from "../../components/public/CTASection";
import { useSettings } from "../../context/SettingsContext";
import { SITE_URL } from "../../lib/constants";

export function ProjectDetailPage() {
  const { slug = "" } = useParams();
  const { settings } = useSettings();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    publicApi
      .project(slug)
      .then(setProject)
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError("This project could not be loaded right now.");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const jsonLd = useMemo(() => {
    if (!project) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.title,
      description: project.summary,
      url: `${SITE_URL}/portfolio/${project.slug}`,
      creator: { "@type": "Organization", name: settings.companyName, url: SITE_URL },
      dateCreated: project.completedYear ? `${project.completedYear}` : undefined,
      keywords: project.technologies.join(", "),
    };
  }, [project, settings.companyName]);

  if (loading) {
    return (
      <div className="container-page py-24">
        <Spinner label="Loading project" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container-page py-24">
        <Seo title={`Project not found | ${settings.companyName}`} path={`/portfolio/${slug}`} noindex />
        <EmptyState
          title="Project not found"
          description="This case study may have been unpublished or moved."
          action={
            <ButtonLink to="/portfolio">
              <ArrowLeft className="h-4 w-4" /> Back to portfolio
            </ButtonLink>
          }
        />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="container-page py-24">
        <ErrorPanel message={error || "Project unavailable."} onRetry={load} />
      </div>
    );
  }

  const sections = [
    { title: "The challenge", content: project.challenge },
    { title: "Our approach", content: project.solution },
    { title: "The outcome", content: project.outcome },
  ].filter((section) => section.content);

  return (
    <>
      <Seo
        title={project.seoTitle || `${project.title} | ${settings.companyName}`}
        description={project.seoDescription || project.summary}
        path={`/portfolio/${project.slug}`}
        image={project.coverImageUrl || undefined}
        type="article"
        jsonLd={jsonLd}
      />

      <section className="relative overflow-hidden border-b border-line">
        <div className="container-page relative py-12 sm:py-16">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Link to="/" className="transition hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/portfolio" className="transition hover:text-white">
              Work
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-white/70">{project.title}</span>
          </div>

          <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-semibold text-accent">
                  {project.category}
                </span>
                {project.completedYear ? <span className="text-muted">{project.completedYear}</span> : null}
                {project.clientDisplayName ? <span className="text-muted">· {project.clientDisplayName}</span> : null}
              </div>
              <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {project.title}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{project.summary}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {project.demoUrl ? (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6D28D9]"
                  >
                    Visit project <ExternalLink className="h-4 w-4" />
                  </a>
                ) : null}
                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
                  >
                    <Github className="h-4 w-4" /> Source
                  </a>
                ) : null}
              </div>
            </div>

            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-primary/25 via-surface-raised to-ink">
              {project.coverImageUrl ? (
                <img src={project.coverImageUrl} alt={`${project.title} cover`} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <span className="font-display text-5xl font-semibold text-white/15">
                    {project.title.slice(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="space-y-5 text-base leading-relaxed text-white/80">
              {project.description
                .split(/\n{2,}/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>

            {sections.map((section) => (
              <div key={section.title} className="mt-12">
                <h2 className="font-display text-2xl font-semibold text-white">{section.title}</h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-white/80">
                  {section.content!
                    .split(/\n{2,}/)
                    .map((paragraph) => paragraph.trim())
                    .filter(Boolean)
                    .map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                </div>
              </div>
            ))}

            {project.images.length > 0 ? (
              <div className="mt-12">
                <h2 className="font-display text-2xl font-semibold text-white">Project gallery</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {project.images.map((image) => (
                    <figure key={image.id} className="overflow-hidden rounded-xl border border-white/10 bg-surface">
                      <img src={image.imageUrl} alt={image.altText || project.title} loading="lazy" className="w-full" />
                      {image.altText ? (
                        <figcaption className="px-4 py-3 text-xs text-muted">{image.altText}</figcaption>
                      ) : null}
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-surface/70 p-5">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Technologies</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <span key={tech} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-white/70">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-primary/25 bg-primary/10 p-5">
              <h2 className="font-display text-lg font-semibold text-white">Have a similar challenge?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Tell us about your context and we will suggest a sensible starting point.
              </p>
              <ButtonLink to="/contact" className="mt-4 w-full" size="sm">
                Discuss your project <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
            <Link to="/portfolio" className="inline-flex items-center gap-2 px-1 text-sm font-semibold text-muted transition hover:text-white">
              <ArrowLeft className="h-4 w-4" /> All work
            </Link>
          </aside>
        </div>
      </section>

      {project.relatedProjects.length > 0 ? (
        <section className="border-y border-line bg-ink/40 py-16">
          <div className="container-page">
            <h2 className="font-display text-2xl font-semibold text-white">Related work</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.relatedProjects.map((related) => (
                <ProjectCard key={related.id} project={related} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CTASection />
    </>
  );
}
