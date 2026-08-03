import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircleIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  MailIcon,
  PackageCheckIcon,
  ShieldCheckIcon,
} from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../lib/apiClient';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required.').email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').min(6, 'Password must be at least 6 characters.')
});

type LoginValues = z.infer<typeof loginSchema>;

const DEMO_CREDENTIALS = { email: 'admin@dealport.com', password: 'Admin123!' };

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: DEMO_CREDENTIALS
  });

  if (isAuthenticated) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? '/dashboard'} replace />;
  }

  const completeLogin = async (values: LoginValues) => {
    setFormError(null);
    try {
      await login({ email: values.email.trim(), password: values.password });
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? '/dashboard', { replace: true });
    } catch (caught) {
      setFormError(
        caught instanceof ApiError
          ? caught.message
          : 'Unable to reach the API. Please try again in a moment.'
      );
    }
  };

  const quickLogin = async () => {
    setDemoLoading(true);
    await completeLogin(DEMO_CREDENTIALS);
    setDemoLoading(false);
  };

  const inputClass =
    'h-[58px] w-full rounded-[16px] border border-[#D9E4E0] bg-white pl-[52px] pr-4 text-[16px] text-cyprus placeholder:text-[#8A9491] transition focus:border-ocean focus:ring-4 focus:ring-ocean/15 sm:h-[62px] sm:text-[17px]';

  return (
    <div className="min-h-screen bg-aqua px-4 py-5 sm:px-6 sm:py-7 lg:flex lg:items-center lg:px-8 lg:py-8">
      <main className="mx-auto grid w-full max-w-[1440px] overflow-hidden rounded-[28px] bg-white shadow-[0_16px_48px_rgba(23,31,42,0.12)] lg:min-h-[700px] lg:grid-cols-[40%_60%] xl:h-[min(820px,calc(100vh-64px))]">
        <section className="relative hidden overflow-hidden bg-cyprus px-10 py-9 text-white lg:flex lg:flex-col xl:px-11 xl:py-10">
          <div className="pointer-events-none absolute -right-[95px] -top-[110px] h-[330px] w-[330px] rounded-full bg-ocean/25" />

          <div className="relative z-10 inline-flex w-fit rounded-2xl bg-white px-4 py-3 shadow-sm">
            <Logo />
          </div>

          <div className="relative z-10 mt-12 xl:mt-14">
            <div className="flex h-[68px] w-[68px] items-center justify-center rounded-[22px] bg-ocean text-white shadow-sm">
              <PackageCheckIcon className="h-8 w-8" strokeWidth={2.4} aria-hidden />
            </div>
            <p className="mt-7 text-[14px] font-bold uppercase tracking-[0.16em] text-white/70 xl:text-[15px]">
              Admin workspace
            </p>
            <h2 className="mt-4 max-w-[470px] text-[38px] font-extrabold leading-[1.12] tracking-[-0.035em] xl:text-[42px]">
              Manage your catalogue with confidence.
            </h2>
            <p className="mt-5 max-w-[480px] text-[16px] leading-[1.65] text-white/85 xl:text-[17px]">
              Keep products, pricing, inventory, and performance insights organised in one secure workspace.
            </p>
          </div>

          <div className="relative z-10 mt-auto space-y-3 pt-8">
            <Feature icon={ShieldCheckIcon} title="Protected admin access" detail="Your management tools stay behind secure authentication" />
            <div className="[@media(max-height:800px)]:hidden">
              <Feature icon={PackageCheckIcon} title="Catalogue control" detail="Create, review, and update products from one dashboard" />
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-9 sm:px-10 lg:px-12 lg:py-9 xl:px-16">
          <div className="w-full max-w-[700px]">
            <p className="text-[14px] font-bold uppercase tracking-[0.05em] text-ocean">
              Secure admin access
            </p>
            <h1 className="mt-2 text-[34px] font-extrabold leading-tight tracking-[-0.025em] text-cyprus sm:text-[38px]">
              Welcome back
            </h1>
            <p className="mt-1.5 text-[16px] leading-7 text-[#596477] sm:text-[17px]">
              Sign in to manage the DEALPORT product catalogue and dashboard.
            </p>

            {formError && (
              <div role="alert" className="mt-6 flex items-start gap-2 rounded-xl bg-[#FDECEC] px-4 py-3 text-sm font-semibold text-[#C42B2B]">
                <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{formError}</span>
              </div>
            )}

            <form className="mt-8 space-y-5" onSubmit={handleSubmit(completeLogin)} noValidate>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-[14px] font-bold uppercase text-[#566174]">
                  Work email
                </label>
                <div className="relative">
                  <MailIcon className="absolute left-[18px] top-1/2 h-5 w-5 -translate-y-1/2 text-[#697386]" aria-hidden />
                  <input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} className={inputClass} {...register('email')} />
                </div>
                {errors.email && <p id="email-error" className="mt-2 text-sm font-semibold text-[#D3262C]">{errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-[14px] font-bold uppercase text-[#566174]">
                  Password
                </label>
                <div className="relative">
                  <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined} className={`${inputClass} pl-5 pr-16`} {...register('password')} />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-[#697386] transition hover:bg-[#F3F4F5] hover:text-[#07111F]">
                    {showPassword ? <EyeOffIcon className="h-5 w-5" aria-hidden /> : <EyeIcon className="h-5 w-5" aria-hidden />}
                  </button>
                </div>
                {errors.password && <p id="password-error" className="mt-2 text-sm font-semibold text-[#D3262C]">{errors.password.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting || Boolean(demoLoading)} className="inline-flex h-[62px] w-full items-center justify-center gap-3 rounded-[18px] bg-ocean text-[17px] font-bold text-white transition hover:bg-[#43946A] active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-65">
                {isSubmitting && <Loader2Icon className="h-5 w-5 animate-spin" aria-hidden />}
                {isSubmitting ? 'Signing in…' : 'Sign in to Console'}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4 text-[13px] font-bold uppercase text-[#697386] before:h-px before:flex-1 before:bg-[#D8DADC] after:h-px after:flex-1 after:bg-[#D8DADC]">
              <span className="whitespace-nowrap">Demo access</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-stretch">
              <div className="rounded-[16px] border border-[#D9DDE2] bg-[#FAFAFA] px-4 py-3.5">
                <p className="text-[15px] font-extrabold text-[#07111F]">Explore the admin dashboard</p>
                <p className="mt-1 text-[13px] leading-5 text-[#5D687B]">
                  Use the seeded account to review products and management features safely.
                </p>
              </div>
              <button type="button" onClick={quickLogin} disabled={demoLoading || isSubmitting} className="inline-flex min-h-[68px] items-center justify-center gap-2 rounded-[16px] border border-ocean px-6 text-[15px] font-extrabold text-ocean transition hover:bg-aqua disabled:cursor-not-allowed disabled:opacity-60">
                {demoLoading && <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />}
                {demoLoading ? 'Opening…' : 'Open demo'}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function Feature({ icon: Icon, title, detail }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>; title: string; detail: string }) {
  return (
    <div className="flex min-h-[82px] items-center gap-4 rounded-[20px] border border-white/20 bg-white/10 px-5 py-4">
      <Icon className="h-6 w-6 shrink-0" strokeWidth={2.2} aria-hidden />
      <div>
        <p className="text-[16px] font-extrabold">{title}</p>
        <p className="mt-0.5 text-[13px] leading-5 text-white/75">{detail}</p>
      </div>
    </div>
  );
}
