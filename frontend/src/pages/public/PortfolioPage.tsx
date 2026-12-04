import { useEffect, useState } from "react";
import { FolderOpen } from "lucide-react";
import { publicApi } from "../../lib/publicApi";
import type { ProjectSummary } from "../../types/api";
import { Seo } from "../../components/Seo";
import { PageHero } from "../../components/public/PageHero";
import { ProjectCard } from "../../components/public/ProjectCard";
import { CTASection } from "../../components/public/CTASection";
import { ButtonLink } from "../../components/ui/Button";
import { EmptyState, ErrorPanel, Reveal } from "../../components/ui/Feedback";
import { Pagination } from "../../components/ui/Pagination";
import { useSettings } from "../../context/SettingsContext";
import { cn } from "../../lib/utils";

export function PortfolioPage() {
  const { settings } = useSettings();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    publicApi.projectCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    publicApi
      .projects({ page, size: 9, category: category || undefined })
      .then((result) => {
        if (!active) return;
        setProjects(result.content);
        setTotalPages(result.totalPages);
        setTotal(result.totalElements);
      })
      .catch(() => {
        if (active) setError("The portfolio could not be loaded right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, category]);

  return (
    <>
      <Seo
        title={`Portfolio | ${settings.companyName}`}
        description="Selected software projects: the problem, the approach and the outcome. Only verified case studies are published."
        path="/portfolio"
      />
      <PageHero
        eyebrow="Work"
        title="Software projects, documented honestly"
        description="We publish case studies when a project is complete and the client is comfortable with the details. Each entry covers the problem, the approach and what changed."
      />

      <section className="container-page py-14 sm:py-20">
        {categories.length > 0 ? (
          <div className="mb-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setPage(0);
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                category === ""
                  ? "border-primary bg-primary text-white"
                  : "border-white/10 bg-white/[0.03] text-muted hover:border-white/20 hover:text-white",
              )}
            >
              All work
            </button>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setCategory(item);
                  setPage(0);
                }}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  category === item
                    ? "border-primary bg-primary text-white"
                    : "border-white/10 bg-white/[0.03] text-muted hover:border-white/20 hover:text-white",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        ) : null}

        {error ? <ErrorPanel message={error} /> : null}

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-80 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={<FolderOpen className="h-8 w-8" />}
            title={category ? "No published projects in this category yet" : "Case studies are being prepared"}
            description="We publish project details only after completion and client approval. In the meantime, explore our services or tell us about the problem you need solved."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <ButtonLink to="/services">Explore services</ButtonLink>
                <ButtonLink to="/contact" variant="secondary">
                  Start a conversation
                </ButtonLink>
              </div>
            }
          />
        ) : (
          <>
            <p className="mb-5 text-xs text-muted">
              {total} published {total === 1 ? "project" : "projects"}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <Reveal key={project.id} delay={index * 0.04}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </section>

      <CTASection
        title="Want to see your project here?"
        description="Every case study starts with a clear problem and a team willing to solve it properly. Tell us what you are working on."
      />
    </>
  );
}
