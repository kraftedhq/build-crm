import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { roleTypes } from '../../types';
import { InviteUserSchema } from '../../types/schemas';

type Inputs = z.infer<typeof InviteUserSchema>;

const InviteUser = () => {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<Inputs>({
    resolver: zodResolver(InviteUserSchema)
  });

  const { mutateAsync } = usePostRequest({
    url: 'users/invite',
    queryKey: 'users'
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await mutateAsync(data, {
        onSuccess: () => {
          notifySuccess('User has been invited successfully.');
        }
      });

      reset();
    } catch (error: any) {
      notifyError(error.message);
    }
    setLoading(false);
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Invite a user" primary={false} />

      <div className="z-0 bg-white pb-2.5 text-black  sm:px-7.5 xl:pb-1">
        <div className=" flex w-full flex-col lg:w-8/12">
          <form onSubmit={handleSubmit(onSubmit)} className=" mb-10">
            <div className="mb-4 mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel text="First Name" name="first_name" required />
                <div className="mt-2">
                  <input
                    type="text"
                    id="first_name"
                    {...register('first_name')}
                    className={`input-class ${errors.first_name ? 'border-red-500' : ''}`}
                  />
                  {errors.first_name?.message && <ErrorMessage error={errors.first_name.message} />}
                </div>
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel text="Last Name" name="other_name" required />
                <div className="mt-2">
                  <input
                    type="text"
                    id="other_name"
                    {...register('other_name')}
                    className={`input-class ${errors.other_name ? 'border-red-500' : ''}`}
                  />
                  {errors.other_name?.message && <ErrorMessage error={errors.other_name.message} />}
                </div>
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel text="Email" name="email" required />
                <div className="mt-2">
                  <input
                    type="email"
                    id="email"
                    {...register('email')}
                    className={`input-class ${errors.email ? 'border-red-500' : ''}`}
                  />
                  {errors.email?.message && <ErrorMessage error={errors.email.message} />}
                </div>
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel text="Telephone Number" name="telephone" required />
                <div className="mt-2">
                  <input
                    type="tel"
                    id="telephone"
                    {...register('telephone')}
                    className={`input-class ${errors.telephone ? 'border-red-500' : ''}`}
                  />
                  {errors.telephone?.message && <ErrorMessage error={errors.telephone.message} />}
                </div>
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="role" text="Role" required />
                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="role" {...register('role')} className="select-class">
                      <option defaultValue="" disabled>
                        Select --
                      </option>
                      {roleTypes.map((role, index) => (
                        <option key={index} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className="h-4" />
                    </span>
                    {errors.role?.message && <ErrorMessage error={errors.role.message} />}
                  </div>
                </div>
              </div>
            </div>

            <LoadingButton text="Invite User" loading={loading} />
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default InviteUser;
