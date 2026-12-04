import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { NAV_LINKS } from "../../lib/constants";
import { cn } from "../../lib/utils";
import { useSettings } from "../../context/SettingsContext";
import { ButtonLink } from "../ui/Button";

export function Logo({ name }: { name: string }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5" aria-label={`${name} home`}>
      <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary to-accent shadow-glow">
        <span className="font-display text-lg font-bold text-white">T</span>
        <span className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent opacity-0 transition group-hover:opacity-100" />
      </span>
      <span className="font-display text-lg font-semibold tracking-tight text-white">{name}</span>
    </Link>
  );
}

export function Header() {
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4 sm:h-20">
        <Logo name={settings.companyName} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  isActive ? "bg-white/5 text-white" : "text-muted hover:bg-white/5 hover:text-white",
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ButtonLink to="/contact" size="md">
            Start a project <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div id="mobile-menu" className="border-t border-white/10 bg-ink/95 lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium",
                    isActive ? "bg-primary/15 text-white" : "text-muted hover:bg-white/5 hover:text-white",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <ButtonLink to="/contact" className="mt-3 w-full">
              Start a project <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
