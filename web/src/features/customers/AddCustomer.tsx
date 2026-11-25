import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Breadcrumb from '../../components/Breadcrumb';

import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { LoadingButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { CustomerSchema } from '../../types/schemas';

type Inputs = z.infer<typeof CustomerSchema>;

const AddCustomer = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<Inputs>({
    resolver: zodResolver(CustomerSchema)
  });

  const [loading, setLoading] = useState(false);
  const { mutateAsync } = usePostRequest({
    url: 'customers',
    queryKey: 'customers'
  });

  const queryClient = useQueryClient();

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await mutateAsync(data);
      notifySuccess('Customer created successfully');
      reset();
    } catch (error) {
      notifyError('Error occurred while creating customer');
    } finally {
      setLoading(false);
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Create a Customer" primary={false} />

      <div className="z-0 bg-white pb-2.5 text-black  sm:px-7.5 xl:pb-1">
        <div className=" flex w-full flex-col lg:w-8/12">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel required name="first_name" text="First Name" />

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
                <QuotationLabel name="other_name" required text="Last Name" />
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
                <QuotationLabel name="email_address" text="Email Address" required />
                <div className="mt-2">
                  <input
                    id="email_address"
                    type="email"
                    {...register('email_address')}
                    className={`input-class ${errors.email_address ? 'border-red-500' : ''}`}
                  />
                  {errors.email_address?.message && <ErrorMessage error={errors.email_address.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="phone_number" text="Telephone Number" />
                <div className="mt-2">
                  <input
                    id="phone_number"
                    type="tel"
                    {...register('phone_number')}
                    className={`input-class ${errors.phone_number ? 'border-red-500' : ''}`}
                  />
                  {errors.phone_number?.message && <ErrorMessage error={errors.phone_number.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="street_address" text="Address" required />
                <div className="mt-2">
                  <input
                    id="street_address"
                    type="text"
                    {...register('street_address')}
                    className={`input-class ${errors.street_address ? 'border-red-500' : ''}`}
                  />
                  {errors.street_address?.message && <ErrorMessage error={errors.street_address.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel text="Street Address Line 2" name="alternative_street_address" />
                <div className="mt-2">
                  <input
                    id="alternative_street_address"
                    type="text"
                    {...register('alternative_street_address')}
                    className={`input-class ${errors.alternative_street_address ? 'border-red-500' : ''}`}
                  />
                  {errors.alternative_street_address?.message && (
                    <ErrorMessage error={errors.alternative_street_address.message} />
                  )}
                </div>
              </div>

              <div className="sm:col-span-2 sm:col-start-1">
                <QuotationLabel name="city" text="Town / City" />
                <div className="mt-2">
                  <input type="text" id="city" {...register('city')} className="input-class" />
                  {errors.city?.message && <ErrorMessage error={errors.city.message} />}
                </div>
              </div>

              <div className="sm:col-span-2">
                <QuotationLabel text="County" name="province" />
                <div className="mt-2">
                  <input type="text" id="province" {...register('province')} className="input-class" />
                  {errors.province?.message && <ErrorMessage error={errors.province.message} />}
                </div>
              </div>

              <div className="sm:col-span-2">
                <QuotationLabel name="postal_code" text="Postcode" />
                <div className="mt-2">
                  <input type="text" id="postal_code" {...register('postal_code')} className="input-class" />
                  {errors.postal_code?.message && <ErrorMessage error={errors.postal_code.message} />}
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

export default AddCustomer;
