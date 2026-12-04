import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { Seo } from "../../components/Seo";
import { ButtonLink } from "../../components/ui/Button";
import { useSettings } from "../../context/SettingsContext";

export function NotFoundPage() {
  const { settings } = useSettings();

  return (
    <>
      <Seo title={`Page not found | ${settings.companyName}`} path="/404" noindex />
      <section className="container-page flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-accent">
          <Compass className="h-8 w-8" />
        </span>
        <p className="mt-6 font-mono text-sm text-accent">404</p>
        <h1 className="mt-3 max-w-xl font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          This page took a different path.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          The link may be outdated, or the page may have moved. Use the links below to get back to something useful.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/">
            <ArrowLeft className="h-4 w-4" /> Back home
          </ButtonLink>
          <ButtonLink to="/services" variant="secondary">
            Explore services
          </ButtonLink>
          <ButtonLink to="/contact" variant="secondary">
            Contact us
          </ButtonLink>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-5 text-xs text-muted">
          <Link to="/portfolio" className="transition hover:text-white">
            Portfolio
          </Link>
          <Link to="/blog" className="transition hover:text-white">
            Blog
          </Link>
          <Link to="/about" className="transition hover:text-white">
            About
          </Link>
        </div>
      </section>
    </>
  );
}
