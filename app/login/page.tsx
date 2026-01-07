"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, Mail, Loader2, ArrowRight, Users, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading, authError, clearError } = useAuth();
  const [formValues, setFormValues] = useState({ email: "", password: "" });
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, isLoading, router]);

  const handleChange = (field: "email" | "password") => (event: React.ChangeEvent<HTMLInputElement>) => {
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (authError) {
      clearError();
    }
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const validate = () => {
    const errors: { email?: string; password?: string } = {};

    if (!formValues.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
      errors.email = "Please enter a valid email";
    }

    if (!formValues.password.trim()) {
      errors.password = "Password is required";
    } else if (formValues.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const result = await login(formValues.email.trim(), formValues.password);
    setIsSubmitting(false);

    if (result.success) {
      router.replace("/");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin text-shopify-green" />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-10 overflow-hidden">
      {/* Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="https://trio-video.s3.ap-east-1.amazonaws.com/hero-section.mp4" type="video/mp4" />
      </video>

      {/* Overlay for better readability */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

      {/* Content */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 bg-white border border-gray-100 rounded-2xl shadow-2xl overflow-hidden relative z-10">
        {/* Brand / Highlights */}
        <div className="relative bg-[#040404] text-white p-10 flex flex-col justify-between overflow-hidden">
          <div className="absolute -right-16 -top-16 w-64 h-64 bg-shopify-green/30 rounded-full blur-3xl"></div>
          <div className="absolute left-10 bottom-16 w-48 h-48 bg-shopify-green/20 rounded-full blur-3xl"></div>
          <div className="relative space-y-6">
            <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/10 rounded-full border border-white/20 backdrop-blur">
              <SparkleIcon />
              <span className="text-sm font-medium tracking-wide">
                TRIO Admin Control Center
              </span>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-gray-400 mb-3">
                Welcome back
              </p>
              <h1 className="text-3xl font-semibold leading-tight">
                Log in to keep TRIO cafe, flowers, and books running smoothly.
              </h1>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <HighlightCard
                title="Unified Platform"
                value="3 Categories"
                subtitle="One powerful dashboard"
                icon={<Users className="w-4 h-4 text-shopify-green" />}
              />
              <HighlightCard
                title="Real-time Insights"
                value="24/7"
                subtitle="Always up to date"
                icon={<TrendingUp className="w-4 h-4 text-shopify-green" />}
              />
            </div>
          </div>
          <div className="relative mt-8 space-y-4 text-sm text-gray-300">
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-shopify-green" />
              Secure admin-only access — every login is audited.
            </p>
            <p>
              Need help? Contact the TRIO platform team at{" "}
              <a href="mailto:support@trio.com" className="text-white underline">
                support@trio.com
              </a>
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="p-10 bg-white flex flex-col justify-center">
          <div className="mb-8">
            <p className="text-sm font-medium text-shopify-green">Administrator Login</p>
            <h2 className="text-2xl font-semibold text-gray-900 mt-2">
              Access the unified dashboard
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Use your admin credentials. Accounts are provisioned by TRIO leadership only.
            </p>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="email"
                  placeholder="admin@trio.com"
                  autoComplete="email"
                  value={formValues.email}
                  onChange={handleChange("email")}
                  className={`pl-10 ${formErrors.email ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
              </div>
              {formErrors.email && (
                <p className="text-xs text-red-500 mt-1">{formErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  value={formValues.password}
                  onChange={handleChange("password")}
                  className={`pl-10 ${formErrors.password ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
              </div>
              {formErrors.password && (
                <p className="text-xs text-red-500 mt-1">{formErrors.password}</p>
              )}
            </div>

            {authError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {authError}
              </div>
            )}

            <div className="flex items-center justify-between text-sm">
              <p className="text-gray-500">This dashboard is for TRIO admins only.</p>
              <a href="mailto:support@trio.com" className="text-shopify-green font-medium">
                Need access?
              </a>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 text-base font-semibold flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Login
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

function HighlightCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide text-gray-400">{title}</p>
        <span className="p-1.5 rounded-lg bg-white/10">{icon}</span>
      </div>
      <p className="text-2xl font-semibold text-white mt-3">{value}</p>
      <p className="text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

function SparkleIcon() {
  return (
    <svg
      className="w-4 h-4 text-shopify-green"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M10 1.5l1.65 4.2 4.35.35-3.33 2.86 1 4.27L10 11.8l-3.67 1.38 1-4.27L4 6.05l4.35-.35L10 1.5zm-5 9.6l.99 2.52 2.64.21-2.02 1.74.61 2.6-2.22-.83-2.22.83.61-2.6-2.02-1.74 2.64-.21L5 11.1zm10 0l.99 2.52 2.64.21-2.02 1.74.61 2.6-2.22-.83-2.22.83.61-2.6-2.02-1.74 2.64-.21.99-2.52z" />
    </svg>
  );
}
