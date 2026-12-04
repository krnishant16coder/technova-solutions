import { ArrowRight, MessageSquare } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { Reveal } from "../ui/Feedback";

export function CTASection({
  title = "Have a project in mind?",
  description = "Tell us what you are building, what is getting in the way and what success looks like. We will respond with a clear next step, not a sales script.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="container-page py-16 sm:py-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/20 via-surface to-ink px-6 py-12 sm:px-10 sm:py-14">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/30 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-grid-fade [background-size:48px_48px] opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="eyebrow">Start a conversation</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{title}</h2>
              <p className="mt-4 text-base leading-relaxed text-muted">{description}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to="/contact" size="lg">
                <MessageSquare className="h-4 w-4" /> Discuss your project
              </ButtonLink>
              <ButtonLink to="/services" size="lg" variant="secondary">
                Explore services <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
