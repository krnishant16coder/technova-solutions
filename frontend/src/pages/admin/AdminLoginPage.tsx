import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/ui/Button";
import { Field, Input } from "../../components/ui/Field";
import { getErrorMessage } from "../../lib/api";
import { Seo } from "../../components/Seo";
import { useSettings } from "../../context/SettingsContext";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export function AdminLoginPage() {
  const { user, login, initializing } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (!initializing && user) {
      navigate("/admin", { replace: true });
    }
  }, [user, initializing, navigate]);

  const onSubmit = async (values: FormValues) => {
    setServerError("");
    try {
      await login(values.email, values.password);
      navigate("/admin", { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <Seo title={`Admin sign in | ${settings.companyName}`} path="/admin/login" noindex />
      <div
        className="pointer-events-none absolute inset-0 bg-grid-fade [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to website
        </Link>

        <div className="rounded-2xl border border-line bg-surface/85 p-6 shadow-card backdrop-blur sm:p-8">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-accent">
            <LockKeyhole className="h-5 w-5" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-semibold text-white">Admin sign in</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Authorised staff only. Sessions use short-lived access tokens and a secure refresh cookie.
          </p>

          {serverError ? (
            <div className="mt-5 rounded-lg border border-red-400/25 bg-red-400/10 px-3.5 py-2.5 text-sm text-red-200" role="alert">
              {serverError}
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
            <Field label="Email" htmlFor="email" error={errors.email?.message} required>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                invalid={Boolean(errors.email)}
                {...register("email")}
              />
            </Field>
            <Field label="Password" htmlFor="password" error={errors.password?.message} required>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  invalid={Boolean(errors.password)}
                  className="pr-11"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted transition hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            <Button type="submit" className="w-full" loading={isSubmitting} size="lg">
              Sign in
            </Button>
          </form>

          <p className="mt-6 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            Access is rate limited. There is no public registration — accounts are created by the platform administrator
            from server environment variables.
          </p>
        </div>
      </div>
    </div>
  );
}
