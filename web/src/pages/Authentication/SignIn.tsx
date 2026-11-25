import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import Logo from '../../assets/logo.svg';
import { ErrorMessage } from '../../components/ErrorMessage';
import { notifyError } from '../../components/toasts';
import { useAuth } from '../../context/AuthContext';
import { LoginSchema } from '../../types/schemas';

type Inputs = z.infer<typeof LoginSchema>;

const SignIn: React.FC = () => {
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);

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
      navigate('dashboard');
    } else {
      navigate('/');
    }
  }, [token, userNumber, userRole, navigate]);

  return (
    <div className="flex h-screen min-w-full  items-center justify-center text-black">
      <div className="w-full p-4 sm:w-4/12 md:w-6/12 lg:w-3/12 ">
        <div className=" flex items-center justify-center">
          <img className=" mb-6 lg:mb-10 lg:h-20" src={Logo} alt="" />
        </div>
        <div className="mb-9">
          <h2 className=" text-2xl font-bold text-black sm:text-title-xl2">Sign In</h2>

          <p>Enter your password and email</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4">
            <label id="email" className="mb-2.5 block font-medium text-black">
              Email <span className=" text-red-500">*</span>
            </label>

            <div className="relative">
              <input id="email" type="email" autoComplete="email" {...register('email')} className="form-class" />
              {errors.email?.message && <ErrorMessage error={errors.email?.message} />}
            </div>
          </div>

          <div className="mb-6">
            <label id="password" className="mb-2.5 block font-medium text-black">
              Password <span className=" text-red-500">*</span>
            </label>
            <div className="relative">
              <input type="password" id="password" {...register('password')} className="form-class" />
              {errors.password?.message && <ErrorMessage error={errors.password?.message} />}
            </div>
          </div>

          <div className="mb-5">
            <button
              disabled={disabled}
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center rounded bg-primary py-2 text-center font-medium text-white hover:bg-opacity-90">
              {loading ? (
                <svg
                  className="-ml-1 mr-3 h-5 w-5 animate-spin text-black"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24">
                  <circle className="opacity-25" stroke="currentColor" strokeWidth="4" cx="12" cy="12" r="10"></circle>
                  <path
                    className="opacity-75"
                    fill="#fff"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Sign In'
              )}
            </button>
          </div>

          <div className="mt-6  ">
            <p>
              Forgotten password?{' '}
              <Link to="/reset-password" className="text-primary underline">
                Reset password
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignIn;
