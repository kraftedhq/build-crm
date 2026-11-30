import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import Logo from '../../assets/build-crm-logo.svg';
import { ErrorMessage } from '../../components/ErrorMessage';
import { notifyError } from '../../components/toasts';
import { useAuth } from '../../context/AuthContext';
import { LoginSchema } from '../../types/schemas';

type Inputs = z.infer<typeof LoginSchema>;

const SignIn: React.FC = () => {
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login, userNumber, token, userRole } = useAuth();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors }
  } = useForm<Inputs>({
    resolver: zodResolver(LoginSchema)
  });

  const emailValue = watch('email');
  const passwordValue = watch('password');
  const navigate = useNavigate();

  const onSubmit: SubmitHandler<Inputs> = async () => {
    setLoading(true);
    try {
      setDisabled(true);
      await login(emailValue, passwordValue);

      setDisabled(false);
      reset();
      navigate('/dashboard');
    } catch (error) {
      notifyError((error as Error).message);
      setDisabled(false);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (userNumber && token && userRole) {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
  }, [token, userNumber, userRole, navigate]);

  return (
    <main className="flex h-screen w-full flex-col gap-8 overflow-hidden bg-[#16776f] p-4 pb-0 pt-16 md:flex-row md:gap-0 md:px-12 md:pb-0 md:pr-8 md:pt-16">
      <section className="hidden min-h-0 flex-1 flex-col gap-8 overflow-y-auto md:flex">
        <div className="min-h-12">
          <img className="h-12 w-auto brightness-0 invert" src={Logo} alt="Build CRM" />
        </div>

        <div className="flex h-full max-w-[560px] flex-col justify-center pb-24">
          <h1 className="break-words text-[40px] font-medium leading-[1.15] text-[#a9ded8]">
            Manage your business with Build CRM
          </h1>
          <p className="mt-4 max-w-[500px] break-words text-base leading-7 text-white/90">
            Build better quotations, manage customers and materials, and keep every part of your operation moving from
            one place.
          </p>
        </div>
      </section>

      <div className="mx-auto min-h-12 md:hidden">
        <img className="h-12 w-auto brightness-0 invert" src={Logo} alt="Build CRM" />
      </div>

      <section className="flex min-h-0 w-full flex-1 items-start justify-center overflow-y-auto p-2 md:min-h-full md:items-center md:px-8 md:py-4">
        <div className="w-full md:w-[50vw] md:max-w-[644px]">
          <div className="h-auto w-full rounded-xl bg-white p-5 md:p-12">
            <div className="mb-6 flex flex-col gap-0">
              <h2 className="break-words text-[22px] font-semibold text-[#1C2434]">Sign in to your account 👋</h2>
              <p className="text-sm font-normal text-[#6b7280]">Continue to Build CRM</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="my-1 space-y-6">
              <div className="w-full space-y-2">
                <label htmlFor="signin-email" className="block text-sm font-medium text-[#35484f]">
                  Email address
                </label>
                <input
                  id="signin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter email address"
                  {...register('email')}
                  className="h-12 w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-sm text-[#1C2434] outline-none transition placeholder:text-[#9ca3af] focus:border-transparent focus:ring-1 focus:ring-[#219653]"
                />
                {errors.email?.message && <ErrorMessage error={errors.email.message} />}
              </div>

              <div>
                <div className="w-full space-y-2">
                  <label htmlFor="signin-password" className="block text-sm font-medium text-[#35484f]">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter password"
                      {...register('password')}
                      className="h-12 w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 pr-12 text-sm text-[#1C2434] outline-none transition placeholder:text-[#9ca3af] focus:border-transparent focus:ring-1 focus:ring-[#219653]"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute right-2 top-0 h-full rounded-md px-3 py-2 text-[#666666] hover:bg-transparent hover:text-[#219653]">
                      {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password?.message && <ErrorMessage error={errors.password.message} />}
                </div>

                <div className="flex items-center justify-end pt-3">
                  <Link
                    to="/reset-password"
                    className="h-9 rounded-md px-0 text-sm font-medium text-[#219653] underline-offset-4 hover:underline">
                    Forgot your password?
                  </Link>
                </div>
              </div>

              <button
                disabled={disabled}
                type="submit"
                className="flex h-11 w-full items-center justify-center rounded-md bg-[#219653] px-8 text-sm font-medium text-white transition hover:bg-[#19733f] disabled:cursor-not-allowed disabled:opacity-50">
                {loading ? (
                  <svg
                    className="h-5 w-5 animate-spin text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24">
                    <circle className="opacity-25" stroke="currentColor" strokeWidth="4" cx="12" cy="12" r="10" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                ) : (
                  'Sign In'
                )}
              </button>

              <div>
                <a
                  className="inline-flex items-center rounded-md p-0 text-sm font-medium text-[#219653] hover:no-underline"
                  href={`mailto:${"tconfig.supportEmail"}`}>
                  <span className="mr-1 font-normal text-[#374151]">Need help with your account?</span>{' '}
                  <span>Contact support</span>
                </a>
              </div>
            </form>
          </div>

          <footer className="mt-4 flex items-center justify-center gap-4">
            <a
              className="py-4 pr-4 text-xs text-white/60 hover:underline lg:text-base"
              href={`mailto:${"tconfig.supportEmail"}`}>
              Need help?
            </a>
            <a
              className="border-l border-white/20 py-4 pl-4 pr-4 text-xs text-white/60 hover:underline lg:text-base"
              href="#">
              Terms &amp; Conditions
            </a>
            <a
              className="border-l border-white/20 py-4 pl-4 text-xs text-white/60 hover:underline lg:text-base"
              href="#">
              Privacy Policy
            </a>
          </footer>
        </div>
      </section>
    </main>
  );
};

export default SignIn;
