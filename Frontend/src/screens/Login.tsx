import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  MailIcon,
  PackageCheckIcon,
  ShieldCheckIcon,
  SparklesIcon,
  type LucideIcon,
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
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams?.get('from') || '/dashboard';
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

  useEffect(() => {
    if (isAuthenticated) router.replace(from);
  }, [from, isAuthenticated, router]);

  if (isAuthenticated) return null;

  const completeLogin = async (values: LoginValues) => {
    setFormError(null);
    try {
      await login({ email: values.email.trim(), password: values.password });
      router.replace(from);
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
    'h-[52px] w-full rounded-[14px] border border-[#D9E4E0] bg-white pl-[48px] pr-4 text-[15px] text-cyprus shadow-[0_1px_2px_rgba(2,51,55,0.02)] placeholder:text-[#8A9491] transition hover:border-[#B9CEC5] focus:border-ocean focus:ring-4 focus:ring-ocean/15 sm:h-[54px]';

  return (
    <div className="min-h-screen bg-aqua px-4 py-4 sm:px-6 lg:flex lg:items-center lg:px-8 lg:py-6">
      <main className="mx-auto grid w-full max-w-[1340px] overflow-hidden rounded-[26px] bg-white shadow-[0_18px_60px_rgba(2,51,55,0.11)] lg:min-h-[640px] lg:grid-cols-[38%_62%] xl:h-[min(740px,calc(100vh-48px))]">
        <section className="relative hidden overflow-hidden bg-cyprus px-9 py-8 text-white lg:flex lg:flex-col xl:px-10 xl:py-9">
          <div className="pointer-events-none absolute -right-[75px] -top-[115px] h-[300px] w-[300px] rounded-full bg-ocean/20" />

          <div className="relative z-10 inline-flex w-fit rounded-2xl bg-white px-4 py-3 shadow-sm">
            <Logo />
          </div>

          <div className="relative z-10 mt-9 xl:mt-10">
            <div className="flex h-[56px] w-[56px] items-center justify-center rounded-[18px] bg-ocean text-white shadow-[0_10px_24px_rgba(78,166,116,0.25)]">
              <PackageCheckIcon className="h-7 w-7" strokeWidth={2.4} aria-hidden />
            </div>
            <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.16em] text-white/65 xl:text-[13px]">
              Admin workspace
            </p>
            <h2 className="mt-3 max-w-[390px] text-[30px] font-extrabold leading-[1.16] tracking-[-0.03em] xl:text-[34px]">
              Manage your catalogue with confidence.
            </h2>
            <p className="mt-4 max-w-[400px] text-[14px] leading-6 text-white/75 xl:text-[15px]">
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

        <section className="flex items-center justify-center px-6 py-8 sm:px-10 lg:px-12 lg:py-8 xl:px-14">
          <div className="w-full max-w-[600px]">
            <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ocean">
              Secure admin access
            </p>
            <h1 className="mt-1.5 text-[29px] font-extrabold leading-tight tracking-[-0.025em] text-cyprus sm:text-[32px]">
              Welcome back
            </h1>
            <p className="mt-1 text-[14px] leading-6 text-[#65706D] sm:text-[15px]">
              Sign in to manage the DEALPORT product catalogue and dashboard.
            </p>

            {formError && (
              <div role="alert" className="mt-6 flex items-start gap-2 rounded-xl bg-[#FDECEC] px-4 py-3 text-sm font-semibold text-[#C42B2B]">
                <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{formError}</span>
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={handleSubmit(completeLogin)} noValidate>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.04em] text-[#566174]">
                  Work email
                </label>
                <div className="relative">
                  <MailIcon className="absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#697386]" aria-hidden />
                  <input id="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} className={inputClass} {...register('email')} />
                </div>
                {errors.email && <p id="email-error" className="mt-2 text-sm font-semibold text-[#D3262C]">{errors.email.message}</p>}
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-[12px] font-bold uppercase tracking-[0.04em] text-[#566174]">
                  Password
                </label>
                <div className="relative">
                  <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined} className={`${inputClass} pl-4 pr-14`} {...register('password')} />
                  <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-xl text-[#697386] transition hover:bg-[#F3F4F5] hover:text-[#07111F]">
                    {showPassword ? <EyeOffIcon className="h-5 w-5" aria-hidden /> : <EyeIcon className="h-5 w-5" aria-hidden />}
                  </button>
                </div>
                {errors.password && <p id="password-error" className="mt-2 text-sm font-semibold text-[#D3262C]">{errors.password.message}</p>}
              </div>

              <button type="submit" disabled={isSubmitting || Boolean(demoLoading)} className="group inline-flex h-[54px] w-full items-center justify-center gap-3 rounded-[14px] bg-ocean px-5 text-[15px] font-bold text-white shadow-[0_10px_24px_rgba(78,166,116,0.22)] transition hover:-translate-y-0.5 hover:bg-[#43946A] hover:shadow-[0_14px_30px_rgba(78,166,116,0.28)] active:translate-y-0 active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-65 disabled:hover:translate-y-0">
                {isSubmitting && <Loader2Icon className="h-5 w-5 animate-spin" aria-hidden />}
                {isSubmitting ? 'Signing in…' : 'Sign in to Console'}
                {!isSubmitting && <ArrowRightIcon className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" aria-hidden />}
              </button>
            </form>

            <div className="my-5 flex items-center gap-4 text-[11px] font-bold uppercase tracking-[0.08em] text-[#7A8581] before:h-px before:flex-1 before:bg-[#E1E7E4] after:h-px after:flex-1 after:bg-[#E1E7E4]">
              <span className="whitespace-nowrap">Demo access</span>
            </div>

            <button type="button" onClick={quickLogin} disabled={demoLoading || isSubmitting} className="group flex w-full items-center gap-3 rounded-[15px] border border-[#CFE4D8] bg-[#F4FBF6] px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-ocean hover:bg-aqua hover:shadow-[0_10px_24px_rgba(2,51,55,0.08)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-ocean shadow-sm">
                {demoLoading ? <Loader2Icon className="h-4.5 w-4.5 animate-spin" aria-hidden /> : <SparklesIcon className="h-4.5 w-4.5" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-extrabold text-cyprus">{demoLoading ? 'Opening demo workspace…' : 'Explore with demo access'}</span>
                <span className="mt-0.5 block text-[12px] leading-5 text-[#65706D]">Use the seeded admin account—no details to enter.</span>
              </span>
              <ArrowRightIcon className="h-4.5 w-4.5 shrink-0 text-ocean transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function Feature({ icon: Icon, title, detail }: { icon: LucideIcon; title: string; detail: string }) {
  return (
    <div className="flex min-h-[72px] items-center gap-3.5 rounded-[17px] border border-white/15 bg-white/[0.08] px-4 py-3.5">
      <Icon className="h-5 w-5 shrink-0" strokeWidth={2.2} aria-hidden />
      <div>
        <p className="text-[14px] font-extrabold">{title}</p>
        <p className="mt-0.5 text-[12px] leading-[1.45] text-white/70">{detail}</p>
      </div>
    </div>
  );
}

export default LoginPage;
