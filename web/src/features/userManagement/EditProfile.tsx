import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePatchRequest from '../../hooks/usePatchRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { EditProfileSchema } from '../../types/schemas';

type Inputs = z.infer<typeof EditProfileSchema>;

const EditProfile = () => {
  const { data } = useGetRequest('profile', 'profile');
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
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
      phone: data?.data.phone
    },
    resolver: zodResolver(EditProfileSchema)
  });

  const { mutateAsync } = usePatchRequest({
    url: 'profile',
    queryKey: 'profile'
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      await mutateAsync(data, {
        onSuccess: () => {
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
      <Breadcrumb pageName="Edit Profile" primary={false} />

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
                    readOnly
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
                    {...register('phone')}
                    className={`input-class ${errors.phone ? 'border-red-500' : ''}`}
                  />
                  {errors.phone?.message && <ErrorMessage error={errors.phone.message} />}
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

export default EditProfile;
