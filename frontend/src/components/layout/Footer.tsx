import { Link } from "react-router-dom";
import { Github, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import { NAV_LINKS } from "../../lib/constants";
import { Logo } from "./Header";

const socialIcons = {
  linkedin: Linkedin,
  github: Github,
  twitter: Twitter,
  instagram: Instagram,
  youtube: Youtube,
} as const;

export function Footer() {
  const { settings } = useSettings();
  const year = new Date().getFullYear();
  const socials = Object.entries(settings.socialLinks ?? {}).filter(([, url]) => Boolean(url));

  return (
    <footer className="mt-24 border-t border-line bg-ink/60">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo name={settings.companyName} />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{settings.footerAbout}</p>
            {socials.length > 0 ? (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {socials.map(([key, url]) => {
                  const Icon = socialIcons[key as keyof typeof socialIcons];
                  if (!Icon) return null;
                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={key}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-muted transition hover:border-primary/40 hover:text-white"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Company</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.filter((link) => link.to !== "/").map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-muted transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/admin/login" className="text-muted/60 transition hover:text-white">
                  Admin sign in
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Services</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/services/web-development" className="text-muted transition hover:text-white">
                  Web development
                </Link>
              </li>
              <li>
                <Link to="/services/custom-software-development" className="text-muted transition hover:text-white">
                  Custom software
                </Link>
              </li>
              <li>
                <Link to="/services/ai-automation" className="text-muted transition hover:text-white">
                  AI &amp; automation
                </Link>
              </li>
              <li>
                <Link to="/services/cloud-devops" className="text-muted transition hover:text-white">
                  Cloud &amp; DevOps
                </Link>
              </li>
              <li>
                <Link to="/services" className="font-semibold text-accent transition hover:text-white">
                  All services
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              {settings.email ? (
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <a href={`mailto:${settings.email}`} className="transition hover:text-white">
                    {settings.email}
                  </a>
                </li>
              ) : null}
              {settings.phone ? (
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <a href={`tel:${settings.phone}`} className="transition hover:text-white">
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.address ? (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="whitespace-pre-line">{settings.address}</span>
                </li>
              ) : null}
              {!settings.email && !settings.phone && !settings.address ? (
                <li>
                  <Link to="/contact" className="text-accent transition hover:text-white">
                    Use the contact form
                  </Link>
                </li>
              ) : null}
              {settings.businessHours ? <li className="text-xs text-muted/70">{settings.businessHours}</li> : null}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.legalName || settings.companyName}. {settings.footerCopyright}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy" className="transition hover:text-white">
              Privacy policy
            </Link>
            <Link to="/terms" className="transition hover:text-white">
              Terms of service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
