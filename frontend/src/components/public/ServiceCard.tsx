import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "../../types/api";
import { serviceIcon } from "../../lib/icons";

export function ServiceCard({ service }: { service: Service }) {
  const Icon = serviceIcon(service.icon);
  return (
    <Link
      to={`/services/${service.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow"
    >
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/20 blur-2xl transition group-hover:bg-primary/30"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-accent">
          <Icon className="h-5 w-5" />
        </span>
        <ArrowUpRight className="h-4 w-4 text-muted transition group-hover:text-accent" />
      </div>
      <h3 className="relative mt-5 font-display text-lg font-semibold text-white">{service.title}</h3>
      <p className="relative mt-2 flex-1 text-sm leading-relaxed text-muted">{service.shortDescription}</p>
      {service.technologies.length > 0 ? (
        <div className="relative mt-4 flex flex-wrap gap-1.5">
          {service.technologies.slice(0, 3).map((tech) => (
            <span key={tech} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-white/60">
              {tech}
            </span>
          ))}
        </div>
      ) : null}
    </Link>
  );
}
