import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { ProjectSummary } from "../../types/api";

export function ProjectCard({ project, featured = false }: { project: ProjectSummary; featured?: boolean }) {
  return (
    <Link
      to={`/portfolio/${project.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface/70 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-primary/25 via-surface-raised to-ink">
        {project.coverImageUrl ? (
          <img
            src={project.coverImageUrl}
            alt={`${project.title} cover`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-display text-4xl font-semibold text-white/15">{project.title.slice(0, 2).toUpperCase()}</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-ink/70 px-2.5 py-1 text-[11px] font-semibold text-white/80 backdrop-blur">
          {project.category}
        </span>
      </div>
      <div className={`flex flex-1 flex-col p-5 ${featured ? "sm:p-6" : ""}`}>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-white">{project.title}</h3>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:text-accent" />
        </div>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{project.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {project.technologies.slice(0, 4).map((tech) => (
            <span key={tech} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-white/60">
              {tech}
            </span>
          ))}
          {project.completedYear ? <span className="ml-auto text-[11px] text-muted/70">{project.completedYear}</span> : null}
        </div>
      </div>
    </Link>
  );
}
