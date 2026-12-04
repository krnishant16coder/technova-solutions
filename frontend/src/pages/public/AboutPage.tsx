import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  Handshake,
  Layers,
  LockKeyhole,
  MessageSquare,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Seo } from "../../components/Seo";
import { PageHero } from "../../components/public/PageHero";
import { CTASection } from "../../components/public/CTASection";
import { Reveal, SectionHeading } from "../../components/ui/Feedback";
import { ButtonLink } from "../../components/ui/Button";
import { useSettings } from "../../context/SettingsContext";

const principles = [
  {
    icon: Compass,
    title: "Clarity before code",
    text: "We agree on the problem, the users and the definition of done before implementation starts.",
  },
  {
    icon: Layers,
    title: "Simple, modular systems",
    text: "Clear boundaries and boring technology where it fits. Complexity has to earn its place.",
  },
  {
    icon: LockKeyhole,
    title: "Security is not a phase",
    text: "Authentication, authorization, validation and auditability are designed in from the beginning.",
  },
  {
    icon: MessageSquare,
    title: "Direct communication",
    text: "You hear about risks early. Trade-offs are documented and decisions are made with you, not for you.",
  },
  {
    icon: Wrench,
    title: "Built to be maintained",
    text: "Readable code, automated tests, migrations and runbooks so your team can own the result.",
  },
  {
    icon: Handshake,
    title: "Accountable delivery",
    text: "Milestones, demos and working software. Progress is something you can inspect, not just a status report.",
  },
];

const stack = [
  { label: "Frontend", items: ["React", "TypeScript", "Next.js", "Tailwind CSS", "React Native"] },
  { label: "Backend", items: ["Java 21", "Spring Boot", "ASP.NET Core", "REST APIs", "PostgreSQL"] },
  { label: "AI & data", items: ["OpenAI API", "Spring AI", "Python", "pgvector", "Document pipelines"] },
  { label: "Cloud & delivery", items: ["Docker", "Kubernetes", "AWS", "Azure", "GitHub Actions"] },
];

export function AboutPage() {
  const { settings } = useSettings();

  return (
    <>
      <Seo
        title={`About ${settings.companyName} | Software Engineering Agency`}
        description={`Learn how ${settings.companyName} approaches software delivery: clear scoping, maintainable architecture, security by default and direct communication.`}
        path="/about"
      />
      <PageHero
        eyebrow="About"
        title="A focused team with a high bar for delivery."
        description={`${settings.companyName} is a software development agency working with organisations that need dependable web, mobile, cloud and AI systems. We combine senior engineering with a delivery process built around clarity.`}
      />

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Our approach"
              title="Software is a business decision, not a coding exercise"
              description="Every engagement starts with the outcome you need. We work backwards from there to the smallest architecture that can deliver it reliably."
            />
            <div className="mt-6 space-y-5 text-base leading-relaxed text-muted">
              <p>
                We have seen too many projects fail for reasons that had little to do with programming skill: unclear
                scope, no agreement on priorities, undocumented assumptions and systems that nobody could safely
                change after launch.
              </p>
              <p>
                Our response is a deliberately unglamorous process. We map the workflow, write down the constraints,
                agree on milestones and build in short iterations. You see working software early and often. Risks are
                raised while they are still cheap to fix.
              </p>
              <p>
                We are comfortable working with existing teams and legacy systems. Sometimes the right answer is a
                focused integration or a staged modernisation, not a rewrite. We will tell you when that is the case.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/contact">
                Talk to us <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink to="/services" variant="secondary">
                Explore services
              </ButtonLink>
            </div>
          </div>

          <Reveal>
            <div className="rounded-2xl border border-line bg-surface/70 p-6 shadow-card sm:p-8">
              <p className="eyebrow">What you can expect</p>
              <ul className="mt-5 space-y-4">
                {[
                  "A named team with direct access to the engineers doing the work",
                  "A written scope, assumptions and delivery plan before the build",
                  "Working software at every milestone, not a big reveal at the end",
                  "Automated tests and documented deployment steps",
                  "An honest answer when a request is not worth the cost",
                  "A handover your team can actually use",
                ].map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-white/85">
                    <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 rounded-xl border border-primary/20 bg-primary/10 px-4 py-3 text-xs leading-relaxed text-accent">
                <Sparkles className="mb-2 h-4 w-4" />
                We publish case studies only when a project is complete and the client is comfortable with the details.
                No invented logos, testimonials or statistics.
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-ink/40 py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Principles"
            title="The standards we hold ourselves to"
            description="These are not slogans. They shape how we scope, build, review and hand over every project."
            align="center"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {principles.map((principle, index) => (
              <Reveal key={principle.title} delay={index * 0.04}>
                <div className="h-full rounded-2xl border border-line bg-surface/60 p-6">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-accent">
                    <principle.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-white">{principle.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{principle.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Technology"
            title="Tools chosen for the problem, not the trend"
            description="Our default stack is mature, well supported and easy to hire for. We introduce alternatives when the requirement genuinely calls for them."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {stack.map((group) => (
              <div key={group.label} className="rounded-2xl border border-line bg-surface/60 p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{group.label}</h3>
                <ul className="mt-3 space-y-2 text-sm text-white/80">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-accent" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-4">
        <div className="rounded-2xl border border-line bg-surface/60 p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-white">A note on content</h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
            This website is intentionally free of fabricated client names, invented testimonials and vanity metrics.
            Services and technical capabilities are real. Portfolio entries, testimonials and articles appear only when
            the team publishes verified content through the admin dashboard.{" "}
            <Link to="/portfolio" className="text-accent underline underline-offset-4">
              See the portfolio
            </Link>{" "}
            or{" "}
            <Link to="/contact" className="text-accent underline underline-offset-4">
              start a conversation
            </Link>
            .
          </p>
        </div>
      </section>

      <CTASection title="Let's talk about what you are building" />
    </>
  );
}
