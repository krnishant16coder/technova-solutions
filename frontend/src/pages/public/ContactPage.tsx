import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { publicApi } from "../../lib/publicApi";
import type { Service } from "../../types/api";
import { Seo } from "../../components/Seo";
import { PageHero } from "../../components/public/PageHero";
import { Button } from "../../components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "../../components/ui/Field";
import { ErrorPanel, Spinner } from "../../components/ui/Feedback";
import { useSettings } from "../../context/SettingsContext";
import { getErrorMessage, getFieldErrors } from "../../lib/api";
import { BUDGET_CURRENCIES, TIMELINES } from "../../lib/constants";

const optionalAmount = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value), "Enter a valid amount");

const schema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(150, "Name is too long"),
    email: z.string().trim().email("Enter a valid email address").max(255, "Email is too long"),
    phone: z
      .string()
      .trim()
      .regex(/^[+()\-\s0-9]{6,40}$/, "Enter a valid phone number, including country code"),
    company: z.string().trim().max(180, "Company name is too long").optional(),
    country: z.string().trim().min(1, "Country is required").max(100, "Country is too long"),
    serviceIds: z.array(z.string()).min(1, "Select at least one service").max(10, "Select at most 10 services"),
    budgetCurrency: z.enum(BUDGET_CURRENCIES),
    budgetMin: optionalAmount,
    budgetMax: optionalAmount,
    projectDescription: z
      .string()
      .trim()
      .min(30, "Please describe the project in at least 30 characters")
      .max(5000, "Description must be at most 5000 characters"),
    expectedTimeline: z.string().min(1, "Select an expected timeline"),
    consent: z.literal(true, { message: "Please accept the privacy policy" }),
    website: z.string().max(200).optional(),
  })
  .superRefine((values, context) => {
    if (values.budgetMin && values.budgetMax) {
      const min = Number(values.budgetMin);
      const max = Number(values.budgetMax);
      if (Number.isFinite(min) && Number.isFinite(max) && max < min) {
        context.addIssue({
          code: "custom",
          path: ["budgetMax"],
          message: "Maximum budget must be greater than or equal to the minimum",
        });
      }
    }
  });

type FormValues = z.infer<typeof schema>;

export function ContactPage() {
  const { settings } = useSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");
  const [formStartedAt, setFormStartedAt] = useState(() => Date.now());
  const [serverError, setServerError] = useState("");
  const [reference, setReference] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      company: "",
      country: "",
      serviceIds: [],
      budgetCurrency: "INR",
      budgetMin: "",
      budgetMax: "",
      projectDescription: "",
      expectedTimeline: "",
      consent: false as unknown as true,
      website: "",
    },
  });

  useEffect(() => {
    publicApi
      .services()
      .then(setServices)
      .catch(() => setServicesError("The service list could not be loaded. You can still send an inquiry with a general description."))
      .finally(() => setServicesLoading(false));
  }, []);

  const onSubmit = async (values: FormValues) => {
    setServerError("");
    try {
      const result = await publicApi.submitInquiry({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        company: values.company || undefined,
        country: values.country,
        serviceIds: values.serviceIds,
        budgetCurrency: values.budgetCurrency,
        budgetMin: values.budgetMin ? Number(values.budgetMin) : undefined,
        budgetMax: values.budgetMax ? Number(values.budgetMax) : undefined,
        projectDescription: values.projectDescription,
        expectedTimeline: values.expectedTimeline,
        source: "WEBSITE",
        consent: values.consent,
        website: values.website || undefined,
        formStartedAt,
      });
      setReference(result.reference);
      setSubmittedMessage(result.message);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      let hasFieldError = false;
      Object.entries(fieldErrors).forEach(([field, message]) => {
        if (field in values) {
          setError(field as keyof FormValues, { type: "server", message });
          hasFieldError = true;
        }
      });
      if (!hasFieldError) {
        setServerError(getErrorMessage(error));
      }
    }
  };

  const startAnother = () => {
    setReference("");
    setSubmittedMessage("");
    setFormStartedAt(Date.now());
    reset({
      fullName: "",
      email: "",
      phone: "",
      company: "",
      country: "",
      serviceIds: [],
      budgetCurrency: "INR",
      budgetMin: "",
      budgetMax: "",
      projectDescription: "",
      expectedTimeline: "",
      consent: false as unknown as true,
      website: "",
    });
  };

  return (
    <>
      <Seo
        title={`Contact | ${settings.companyName}`}
        description={`Tell ${settings.companyName} about your project. Share your requirements, timeline and budget range, and we will respond with a clear next step.`}
        path="/contact"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: `Contact ${settings.companyName}`,
          url: "/contact",
        }}
      />
      <PageHero
        eyebrow="Contact"
        title="Tell us what you are building"
        description="Share the problem, the constraints and what success looks like. We will review it and respond with a clear next step — usually within two business days."
      />

      <section className="container-page py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
          <div className="rounded-2xl border border-line bg-surface/60 p-5 shadow-card sm:p-8">
            {reference ? (
              <div className="py-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-semibold text-white">Inquiry received</h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">{submittedMessage}</p>
                <div className="mx-auto mt-5 max-w-xs rounded-xl border border-primary/25 bg-primary/10 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">Your reference</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-white">{reference}</p>
                </div>
                <p className="mt-4 text-xs text-muted">
                  Keep this reference for future correspondence. A confirmation email is sent when email delivery is
                  configured.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button type="button" onClick={startAnother}>
                    Send another inquiry
                  </Button>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
                  >
                    Explore services <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-accent" />
                  <h2 className="font-display text-xl font-semibold text-white">Project inquiry</h2>
                </div>
                <p className="text-sm text-muted">Fields marked with * are required.</p>

                {serverError ? <ErrorPanel message={serverError} /> : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="fullName" error={errors.fullName?.message} required>
                    <Input id="fullName" autoComplete="name" invalid={Boolean(errors.fullName)} {...register("fullName")} />
                  </Field>
                  <Field label="Work email" htmlFor="email" error={errors.email?.message} required>
                    <Input id="email" type="email" autoComplete="email" invalid={Boolean(errors.email)} {...register("email")} />
                  </Field>
                  <Field label="Phone" htmlFor="phone" error={errors.phone?.message} required>
                    <Input id="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" invalid={Boolean(errors.phone)} {...register("phone")} />
                  </Field>
                  <Field label="Company" htmlFor="company" error={errors.company?.message}>
                    <Input id="company" autoComplete="organization" invalid={Boolean(errors.company)} {...register("company")} />
                  </Field>
                  <Field label="Country" htmlFor="country" error={errors.country?.message} required>
                    <Input id="country" autoComplete="country-name" placeholder="India" invalid={Boolean(errors.country)} {...register("country")} />
                  </Field>
                  <Field label="Expected timeline" htmlFor="expectedTimeline" error={errors.expectedTimeline?.message} required>
                    <Select id="expectedTimeline" invalid={Boolean(errors.expectedTimeline)} {...register("expectedTimeline")}>
                      <option value="">Select a timeline</option>
                      {TIMELINES.map((timeline) => (
                        <option key={timeline} value={timeline}>
                          {timeline}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <Field
                  label="Services needed"
                  htmlFor="serviceIds"
                  error={errors.serviceIds?.message}
                  hint="Select every service that applies."
                  required
                >
                  {servicesLoading ? (
                    <div className="py-2">
                      <Spinner label="Loading services" />
                    </div>
                  ) : servicesError ? (
                    <ErrorPanel message={servicesError} />
                  ) : (
                    <Controller
                      control={control}
                      name="serviceIds"
                      render={({ field }) => (
                        <div id="serviceIds" className="grid gap-2 sm:grid-cols-2">
                          {services.map((service) => {
                            const checked = field.value.includes(service.id);
                            return (
                              <label
                                key={service.id}
                                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition ${
                                  checked
                                    ? "border-primary/50 bg-primary/10 text-white"
                                    : "border-white/10 bg-ink/40 text-muted hover:border-white/20 hover:text-white"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  value={service.id}
                                  checked={checked}
                                  onChange={(event) => {
                                    const next = event.target.checked
                                      ? [...field.value, service.id]
                                      : field.value.filter((id) => id !== service.id);
                                    field.onChange(next);
                                  }}
                                  className="mt-0.5 h-4 w-4 rounded border-white/20 bg-ink accent-primary"
                                />
                                {service.title}
                              </label>
                            );
                          })}
                        </div>
                      )}
                    />
                  )}
                </Field>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Currency" htmlFor="budgetCurrency" error={errors.budgetCurrency?.message} required>
                    <Select id="budgetCurrency" {...register("budgetCurrency")}>
                      {BUDGET_CURRENCIES.map((currency) => (
                        <option key={currency} value={currency}>
                          {currency}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Budget minimum" htmlFor="budgetMin" error={errors.budgetMin?.message} hint="Optional">
                    <Input id="budgetMin" inputMode="decimal" placeholder="50000" invalid={Boolean(errors.budgetMin)} {...register("budgetMin")} />
                  </Field>
                  <Field label="Budget maximum" htmlFor="budgetMax" error={errors.budgetMax?.message} hint="Optional">
                    <Input id="budgetMax" inputMode="decimal" placeholder="200000" invalid={Boolean(errors.budgetMax)} {...register("budgetMax")} />
                  </Field>
                </div>

                <Field
                  label="Project description"
                  htmlFor="projectDescription"
                  error={errors.projectDescription?.message}
                  hint="What are you building? What is the current situation and what would success look like? (30–5000 characters)"
                  required
                >
                  <Textarea
                    id="projectDescription"
                    rows={7}
                    invalid={Boolean(errors.projectDescription)}
                    {...register("projectDescription")}
                  />
                </Field>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
                </div>

                <Controller
                  control={control}
                  name="consent"
                  render={({ field }) => (
                    <div>
                      <Checkbox
                        id="consent"
                        label="I agree to the privacy policy"
                        checked={field.value}
                        onChange={(event) => field.onChange(event.target.checked)}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                      <p className="mt-1.5 pl-7 text-xs text-muted">
                        Read our{" "}
                        <Link to="/privacy" className="text-accent underline underline-offset-4">
                          privacy policy
                        </Link>
                        . We use your details only to respond to this inquiry.
                      </p>
                      {errors.consent ? (
                        <p className="mt-1 pl-7 text-xs text-red-300" role="alert">
                          {errors.consent.message}
                        </p>
                      ) : null}
                    </div>
                  )}
                />

                <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-5">
                  <Button type="submit" size="lg" loading={isSubmitting}>
                    Send inquiry <ArrowRight className="h-4 w-4" />
                  </Button>
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <ShieldCheck className="h-3.5 w-3.5 text-accent" /> Your details are never sold or shared.
                  </span>
                </div>
              </form>
            )}
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-line bg-surface/70 p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Contact details</h2>
              <ul className="mt-4 space-y-4 text-sm">
                {settings.email ? (
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="text-xs text-muted">Email</p>
                      <a href={`mailto:${settings.email}`} className="text-white transition hover:text-accent">
                        {settings.email}
                      </a>
                    </div>
                  </li>
                ) : null}
                {settings.phone ? (
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="text-xs text-muted">Phone</p>
                      <a href={`tel:${settings.phone}`} className="text-white transition hover:text-accent">
                        {settings.phone}
                      </a>
                    </div>
                  </li>
                ) : null}
                {settings.address ? (
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="text-xs text-muted">Address</p>
                      <p className="whitespace-pre-line text-white">{settings.address}</p>
                    </div>
                  </li>
                ) : null}
                {settings.businessHours ? (
                  <li className="flex items-start gap-3">
                    <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="text-xs text-muted">Business hours</p>
                      <p className="text-white">{settings.businessHours}</p>
                    </div>
                  </li>
                ) : null}
                {!settings.email && !settings.phone && !settings.address ? (
                  <li className="text-sm leading-relaxed text-muted">
                    Contact details are being configured. Use the form and we will respond to the email address you
                    provide.
                  </li>
                ) : null}
              </ul>
            </div>

            <div className="rounded-2xl border border-primary/20 bg-primary/10 p-6">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <CalendarClock className="h-4 w-4 text-accent" /> What happens next
              </h2>
              <ol className="mt-4 space-y-3 text-sm text-white/80">
                {[
                  "We review your inquiry and confirm the key constraints.",
                  "We reply with clarifying questions or a proposed next step.",
                  "If it is a fit, we schedule a focused discovery call.",
                  "You receive a written scope and plan before any commitment.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/25 text-[11px] font-semibold text-accent">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
