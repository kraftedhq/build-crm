import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePatchRequest from '../../hooks/usePatchRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { roleTypes, userStatuses } from '../../types';
import { EditUserSchema } from '../../types/schemas';

type Inputs = z.infer<typeof EditUserSchema>;

const EditUser = () => {
  const { number } = useParams();
  const [loading, setLoading] = useState(false);
  const { data } = useGetRequest(`users/${number}`, `user-${number}`);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<Inputs>({
    defaultValues: {
      first_name: data?.data.first_name,
      other_name: data?.data.other_name,
      email: data?.data.email,
      phone: data?.data.phone,
      role: data?.data.role,
      status: data?.data.status
    },
    resolver: zodResolver(EditUserSchema)
  });

  const { mutateAsync } = usePatchRequest({
    url: `users/${number}`,
    queryKey: `user-${number}`
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await mutateAsync(data, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [`user-${number}`] });
          queryClient.invalidateQueries({ queryKey: ['users'] });
          notifySuccess('Profile data updated successfully.');
        }
      });

      reset();
    } catch (error: any) {
      notifyError(error.response.data.message);
    }
    setLoading(false);
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Edit CRM User" primary={false} />

      <div className="z-0 bg-white pb-2.5 text-black  sm:px-7.5 xl:pb-1">
        <div className=" flex w-full flex-col lg:w-8/12">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel text="First Name" name="first_name" required />
                <div className="mt-2">
                  <input
                    type="text"
                    id="first_name"
                    defaultValue={data?.data.first_name}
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
                    defaultValue={data?.data.other_name}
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
                    readOnly
                    defaultValue={data?.data.email}
                    {...register('email')}
                    className={`input-class ${errors.email ? 'border-red-500' : ''}`}
                  />
                  {errors.email?.message && <ErrorMessage error={errors.email.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel text="Telephone Number" name="phone" required />
                <div className="mt-2">
                  <input
                    type="tel"
                    id="phone"
                    defaultValue={data?.data.phone}
                    {...register('phone')}
                    className={`input-class ${errors.phone ? 'border-red-500' : ''}`}
                  />
                  {errors.phone?.message && <ErrorMessage error={errors.phone.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="role" text="Role" required />
                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="role" {...register('role')} className="select-class">
                      <option disabled defaultValue="">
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

              <div className="sm:col-span-3">
                <QuotationLabel name="status" text="Status" />

                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="status" {...register('status')} className="select-class">
                      <option disabled value="">
                        Select --
                      </option>

                      {userStatuses.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>

                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.status?.message && <ErrorMessage error={errors.status.message} />}
                  </div>
                </div>
              </div>
            </div>

            <LoadingButton text="Save" loading={loading} />
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default EditUser;
