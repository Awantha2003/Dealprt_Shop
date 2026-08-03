import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircleIcon, EyeIcon, EyeOffIcon, Loader2Icon } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { useAuth } from '../contexts/AuthContext';
import { ApiError } from '../lib/apiClient';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required.').email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').min(6, 'Password must be at least 6 characters.'),
  remember: z.boolean().optional()
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true }
  });

  if (isAuthenticated) {
    const from = (location.state as {from?: string;} | null)?.from;
    return <Navigate to={from ?? '/dashboard'} replace />;
  }

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      await login({ email: values.email.trim(), password: values.password });
      const from = (location.state as {from?: string;} | null)?.from;
      navigate(from ?? '/dashboard', { replace: true });
    } catch (caught) {
      setFormError(
        caught instanceof ApiError ?
        caught.message :
        'Unable to reach the API. Please try again in a moment.'
      );
    }
  };

  const inputClass =
  'h-11 w-full rounded-lg border border-[#E2E7E7] bg-white px-3.5 text-sm text-cyprus placeholder:text-muted transition focus:border-ocean focus:ring-2 focus:ring-ocean/20';

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-aqua px-4 py-10">
      <main className="w-full max-w-[420px]">
        <div className="rounded-card border border-[#EDF1F1] bg-white p-8 shadow-card">
          <Logo className="text-2xl" />

          <h1 className="mt-7 text-2xl font-extrabold text-cyprus">Welcome Back</h1>
          <p className="mt-1.5 text-sm text-muted">
            Sign in to the DEALPORT admin console to manage your catalogue.
          </p>

          {formError &&
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-lg bg-[#FDECEC] px-3.5 py-3 text-sm font-medium text-[#C42B2B]">
            
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>{formError}</span>
            </div>
          }

          <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-cyprus">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@dealport.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className={inputClass}
                {...register('email')} />
              
              {errors.email &&
              <p id="email-error" className="mt-1.5 text-xs font-medium text-danger">
                  {errors.email.message}
                </p>
              }
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-cyprus">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className={`${inputClass} pr-11`}
                  {...register('password')} />
                
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-2 my-auto flex h-8 w-8 items-center justify-center rounded-md text-muted transition hover:bg-aqua hover:text-cyprus">
                  
                  {showPassword ?
                  <EyeOffIcon className="h-4.5 w-4.5" aria-hidden /> :

                  <EyeIcon className="h-4.5 w-4.5" aria-hidden />
                  }
                </button>
              </div>
              {errors.password &&
              <p id="password-error" className="mt-1.5 text-xs font-medium text-danger">
                  {errors.password.message}
                </p>
              }
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-cyprus">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-[#CBD5D5] text-ocean focus:ring-ocean/30"
                {...register('remember')} />
              
              Remember me
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-ocean text-sm font-bold text-white transition hover:bg-[#43946A] disabled:cursor-not-allowed disabled:opacity-70">
              
              {isSubmitting && <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden />}
              {isSubmitting ? 'Signing in…' : 'Login'}
            </button>
          </form>

          <div className="mt-6 rounded-lg bg-aqua px-4 py-3 text-xs leading-relaxed text-cyprus">
            <p className="font-bold">Seeded credentials</p>
            <p className="mt-1 text-muted">
              admin@dealport.com · Admin123!
            </p>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-muted">
          © {new Date().getFullYear()} DEALPORT. Admin access only.
        </p>
      </main>
    </div>);

}