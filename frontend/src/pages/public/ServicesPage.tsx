import { useEffect, useState } from "react";
import { CheckCircle2, Layers, ShieldCheck, Workflow } from "lucide-react";
import { publicApi } from "../../lib/publicApi";
import type { Service } from "../../types/api";
import { Seo } from "../../components/Seo";
import { PageHero } from "../../components/public/PageHero";
import { ServiceCard } from "../../components/public/ServiceCard";
import { CTASection } from "../../components/public/CTASection";
import { EmptyState, ErrorPanel, Reveal, SectionHeading } from "../../components/ui/Feedback";
import { useSettings } from "../../context/SettingsContext";

const deliveryPoints = [
  {
    icon: Workflow,
    title: "Discovery first",
    text: "We clarify users, constraints and success measures before proposing a build.",
  },
  {
    icon: Layers,
    title: "Modular by design",
    text: "Systems are structured around business capabilities with clear interfaces and boundaries.",
  },
  {
    icon: ShieldCheck,
    title: "Secure foundations",
    text: "Authentication, authorization, validation, auditing and backups are part of the plan.",
  },
  {
    icon: CheckCircle2,
    title: "Tested delivery",
    text: "Automated tests and documented releases reduce the risk of every change.",
  },
];

export function ServicesPage() {
  const { settings } = useSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    publicApi
      .services()
      .then(setServices)
      .catch(() => setError("The service catalogue could not be loaded right now."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <>
      <Seo
        title={`Services | ${settings.companyName}`}
        description="Web development, custom software, AI automation, mobile apps, cloud and DevOps, Java and .NET development, SaaS, API integration and maintenance."
        path="/services"
      />
      <PageHero
        eyebrow="Services"
        title="Software services for the full product lifecycle"
        description="From a first architecture decision to long-term maintenance, we provide the engineering capabilities needed to build and operate dependable software."
      />

      <section className="container-page py-16 sm:py-20">
        {error ? <ErrorPanel message={error} onRetry={load} /> : null}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, index) => (
              <div key={index} className="h-60 animate-pulse rounded-2xl border border-white/5 bg-white/[0.03]" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <EmptyState
            title="Services are being updated"
            description="Please check back shortly, or contact us directly to discuss the capability you need."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <Reveal key={service.id} delay={index * 0.03}>
                <ServiceCard service={service} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-line bg-ink/40 py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <SectionHeading
            eyebrow="How engagements work"
            title="A delivery model that reduces risk"
            description="Whether you need a new product, a focused integration or help maintaining an existing system, the foundations are the same."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {deliveryPoints.map((point) => (
              <div key={point.title} className="rounded-2xl border border-line bg-surface/60 p-5">
                <point.icon className="h-5 w-5 text-accent" />
                <h3 className="mt-3 font-display text-base font-semibold text-white">{point.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{point.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection
        title="Not sure which service fits?"
        description="Describe the problem and the outcome you need. We will recommend the smallest sensible engagement — even if that means telling you not to build something."
      />
    </>
  );
}
