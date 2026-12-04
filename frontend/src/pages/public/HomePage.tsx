import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  GitBranch,
  Layers,
  Rocket,
  ShieldCheck,
  Sparkles,
  TestTube2,
} from "lucide-react";
import { publicApi } from "../../lib/publicApi";
import type { BlogPostSummary, ProjectSummary, Service, Testimonial } from "../../types/api";
import { Seo } from "../../components/Seo";
import { ButtonLink } from "../../components/ui/Button";
import { EmptyState, ErrorPanel, Reveal, SectionHeading } from "../../components/ui/Feedback";
import { ServiceCard } from "../../components/public/ServiceCard";
import { ProjectCard } from "../../components/public/ProjectCard";
import { BlogCard } from "../../components/public/BlogCard";
import { CTASection } from "../../components/public/CTASection";
import { useSettings } from "../../context/SettingsContext";
import { serviceIcon } from "../../lib/icons";
import { SITE_URL } from "../../lib/constants";

const processSteps = [
  {
    icon: Compass,
    title: "Discovery",
    description:
      "We map users, workflows, constraints and the outcome that matters. You leave with a scoped plan, not a vague proposal.",
  },
  {
    icon: Layers,
    title: "Architecture",
    description:
      "Data model, interfaces and boundaries are agreed before code. We choose the simplest design that will hold up.",
  },
  {
    icon: GitBranch,
    title: "Build",
    description:
      "Short iterations, visible progress and working software. Weekly demos keep decisions close to the people using the product.",
  },
  {
    icon: Rocket,
    title: "Launch & support",
    description:
      "Automated tests, deployment runbooks, monitoring and a documented handover. We stay available after go-live.",
  },
];

export function HomePage() {
  const { settings } = useSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [posts, setPosts] = useState<BlogPostSummary[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    Promise.allSettled([
      publicApi.services(),
      publicApi.featuredProjects(3),
      publicApi.featuredPosts(3),
      publicApi.testimonials(),
    ]).then(([servicesResult, projectsResult, postsResult, testimonialsResult]) => {
      if (servicesResult.status === "fulfilled") {
        setServices(servicesResult.value);
      } else {
        setError("The service catalogue could not be loaded right now.");
      }
      if (projectsResult.status === "fulfilled") setProjects(projectsResult.value);
      if (postsResult.status === "fulfilled") setPosts(postsResult.value);
      if (testimonialsResult.status === "fulfilled") setTestimonials(testimonialsResult.value);
      setLoading(false);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const jsonLd = useMemo(
    () => [
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: settings.companyName,
        url: SITE_URL,
        description: settings.seoDefaultDescription,
        email: settings.email || undefined,
        telephone: settings.phone || undefined,
      },
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: settings.companyName,
        url: SITE_URL,
      },
    ],
    [settings],
  );

  return (
    <>
      <Seo
        title={settings.seoDefaultTitle}
        description={settings.seoDefaultDescription}
        path="/"
        image={settings.seoOgImageUrl || undefined}
        jsonLd={jsonLd}
      />

      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-grid-fade [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
          aria-hidden="true"
        />
        <div className="container-page relative grid gap-14 pb-20 pt-16 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-28 lg:pt-24">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Accepting new projects
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05 }}
              className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              Software that moves your business <span className="gradient-text">forward.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
            >
              {settings.companyName} designs and builds web, mobile, cloud and AI products for teams that need
              dependable software — not another unfinished prototype.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <ButtonLink to="/contact" size="lg">
                Start a project <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink to="/portfolio" size="lg" variant="secondary">
                See our work
              </ButtonLink>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted"
            >
              {["Web applications", "Mobile apps", "Cloud & DevOps", "AI automation"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> {item}
                </span>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            <div className="absolute -inset-6 rounded-[2rem] bg-primary/20 blur-3xl" aria-hidden="true" />
            <div className="relative rounded-2xl border border-white/10 bg-surface/90 p-5 shadow-card backdrop-blur">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono text-[11px] text-muted">delivery-plan.ts</span>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  { icon: Compass, label: "Discovery & scoping", detail: "Week 1", done: true },
                  { icon: Layers, label: "Architecture & data model", detail: "Week 1-2", done: true },
                  { icon: Code2, label: "Iterative implementation", detail: "In progress", done: false },
                  { icon: TestTube2, label: "Automated test suite", detail: "Continuous", done: false },
                  { icon: ShieldCheck, label: "Security review & launch", detail: "Planned", done: false },
                ].map((step, index) => (
                  <motion.div
                    key={step.label}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + index * 0.08 }}
                    className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3.5 py-3"
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        step.done ? "bg-emerald-400/15 text-emerald-300" : "bg-primary/15 text-accent"
                      }`}
                    >
                      <step.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">{step.label}</p>
                      <p className="text-[11px] text-muted">{step.detail}</p>
                    </div>
                    {step.done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <span className="h-2 w-2 animate-pulse-soft rounded-full bg-accent" />
                    )}
                  </motion.div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-primary/20 bg-primary/10 px-3.5 py-3">
                <div className="flex items-center gap-2 text-xs text-white/80">
                  <Sparkles className="h-4 w-4 text-accent" />
                  Weekly demos. Tested releases.
                </div>
                <span className="font-mono text-[10px] text-accent">v1.0</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-y border-line bg-ink/40 py-16 sm:py-20">
        <div className="container-page">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Capabilities"
              title="Engineering services built around outcomes"
              description="Ten focused services that cover the full lifecycle — from the first architecture decision to long-term maintenance."
            />
            <ButtonLink to="/services" variant="secondary" className="shrink-0">
              All services <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>

          {error ? <div className="mt-8"><ErrorPanel message={error} onRetry={load} /></div> : null}

          {loading ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-56 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 6).map((service, index) => (
                <Reveal key={service.id} delay={index * 0.04}>
                  <ServiceCard service={service} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <SectionHeading
          eyebrow="How we work"
          title="A delivery process you can see"
          description="No black boxes. Every engagement has clear milestones, working software and decisions you can review."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.06}>
              <div className="relative h-full rounded-2xl border border-line bg-surface/60 p-6">
                <span className="font-mono text-xs text-accent">0{index + 1}</span>
                <step.icon className="mt-5 h-6 w-6 text-accent" />
                <h3 className="mt-4 font-display text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {projects.length > 0 ? (
        <section className="border-y border-line bg-ink/40 py-16 sm:py-20">
          <div className="container-page">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="Selected work"
                title="Projects built with care"
                description="A selection of published case studies. Each one explains the problem, the approach and what changed."
              />
              <ButtonLink to="/portfolio" variant="secondary" className="shrink-0">
                View portfolio <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <Reveal key={project.id} delay={index * 0.05}>
                  <ProjectCard project={project} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Why TechNova"
              title="Senior engineering, without the theatre"
              description="You work directly with the people designing and building your software. That keeps decisions fast and accountability clear."
            />
            <ul className="mt-8 space-y-4">
              {[
                {
                  icon: Code2,
                  title: "Direct access to engineers",
                  text: "No hand-offs to an anonymous delivery pool. The people in your calls write the code.",
                },
                {
                  icon: ShieldCheck,
                  title: "Security and quality by default",
                  text: "Validated inputs, role-based access, automated tests and documented deployment steps.",
                },
                {
                  icon: Sparkles,
                  title: "Honest scope and communication",
                  text: "If something is not worth building, we say so. Trade-offs are written down, not hidden.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-accent">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {services.slice(0, 4).map((service) => {
              const Icon = serviceIcon(service.icon);
              return (
                <Link
                  key={service.id}
                  to={`/services/${service.slug}`}
                  className="group rounded-2xl border border-line bg-surface/60 p-5 transition hover:border-primary/40 hover:bg-surface"
                >
                  <Icon className="h-5 w-5 text-accent" />
                  <p className="mt-3 font-display text-sm font-semibold text-white">{service.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{service.shortDescription}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-accent">
                    Explore <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
            {services.length === 0 && !loading ? (
              <div className="sm:col-span-2">
                <EmptyState title="Services are being updated" description="Please check back shortly or contact us to discuss your project." />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {testimonials.length > 0 ? (
        <section className="border-y border-line bg-ink/40 py-16 sm:py-20">
          <div className="container-page">
            <SectionHeading eyebrow="Client feedback" title="What clients say" align="center" />
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((testimonial) => (
                <blockquote key={testimonial.id} className="card p-6">
                  <div className="flex gap-1 text-accent" aria-label={`${testimonial.rating ?? 5} out of 5`}>
                    {Array.from({ length: testimonial.rating ?? 5 }).map((_, index) => (
                      <span key={index} aria-hidden="true">★</span>
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-white/85">“{testimonial.content}”</p>
                  <footer className="mt-5 border-t border-white/10 pt-4 text-xs text-muted">
                    <span className="font-semibold text-white">{testimonial.clientName}</span>
                    {testimonial.clientRole || testimonial.clientCompany ? (
                      <span>
                        {" "}
                        · {[testimonial.clientRole, testimonial.clientCompany].filter(Boolean).join(", ")}
                      </span>
                    ) : null}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {posts.length > 0 ? (
        <section className="container-page py-16 sm:py-20">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Insights"
              title="Notes from the team"
              description="Practical writing about engineering, delivery and the decisions behind reliable software."
            />
            <ButtonLink to="/blog" variant="secondary" className="shrink-0">
              Read the blog <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <Reveal key={post.id} delay={index * 0.05}>
                <BlogCard post={post} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      <CTASection />
    </>
  );
}
