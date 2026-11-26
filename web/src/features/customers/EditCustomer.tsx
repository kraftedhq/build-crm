import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { QuotationLabel } from '../../components/Forms';
import { Loader } from '../../components/Loaders/TableLoader';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePatchRequest from '../../hooks/usePatchRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { CustomerSchema } from '../../types/schemas';

type Inputs = z.infer<typeof CustomerSchema>;

const EditCustomer = () => {
  const [loading, setLoading] = useState(false);

  const { number } = useParams();
  const { data, isLoading, isError } = useGetRequest(`customers/${number}`, `customer-${number}`);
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
      email_address: data?.data.email_address,
      phone_number: data?.data.phone_number,
      alternative_street_address: data?.data.alternative_street_address,
      street_address: data?.data.street_address,
      city: data?.data.city,
      province: data?.data.province,
      postal_code: data?.data.postal_code,
      status: data?.data.status
    },
    resolver: zodResolver(CustomerSchema)
  });

  const { mutateAsync } = usePatchRequest({
    url: `customers/${number}`,
    queryKey: 'customers'
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await mutateAsync(data);
      queryClient.invalidateQueries({ queryKey: [`customer-${number}`] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      notifySuccess('Customer details updated successfully');
      reset();
    } catch (error: any) {
      notifyError(error.message);
    }
    setLoading(false);
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Edit customer details" primary={false} />
      {isLoading && <Loader />}
      {isError && <p>An error ocurred</p>}
      {data === null && (
        <p>
          <span>No data</span>
        </p>
      )}

      <div className="z-0 bg-white pb-2.5 text-black  sm:px-7.5 xl:pb-1">
        <div className=" flex w-full flex-col lg:w-8/12">
          <form onSubmit={handleSubmit(onSubmit)} className=" mb-10">
            <div className="mb-4 mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel required name="first_name" text="First Name" />

                <div className="mt-2">
                  <input
                    type="text"
                    id="first_name"
                    defaultValue={data?.data.first_name}
                    {...register('first_name')}
                    className={`mb-3 block w-full  appearance-none rounded border px-4 py-2 leading-tight text-gray-700 focus:bg-white focus:outline-none ${
                      errors.first_name ? 'border-red-500' : ''
                    }`}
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
                    defaultValue={data?.data.other_name}
                    {...register('other_name')}
                    className={`form-class ${errors.other_name ? 'border-red-500' : ''}`}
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
                    defaultValue={data?.data.email_address}
                    {...register('email_address')}
                    className={`form-class ${errors.email_address ? 'border-red-500' : ''}`}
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
                    defaultValue={data?.data.phone_number}
                    {...register('phone_number')}
                    className={`form-class ${errors.phone_number ? 'border-red-500' : ''}`}
                  />
                  {errors.phone_number?.message && <ErrorMessage error={errors.phone_number.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="status" text="Status" required />
                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="status" {...register('status')} className="select-class">
                      <option value={data?.data.status.toLowerCase()} selected disabled>
                        {data?.data.status}
                      </option>
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.status?.message && <ErrorMessage error={errors.status.message} />}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="street_address" text="Address" required />
                <div className="mt-2">
                  <input
                    id="street_address"
                    type="text"
                    defaultValue={data?.data.street_address}
                    {...register('street_address')}
                    className={`form-class ${errors.street_address ? 'border-red-500' : ''}`}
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
                    defaultValue={data?.data.alternative_street_address}
                    {...register('alternative_street_address')}
                    className={`form-class ${errors.alternative_street_address ? 'border-red-500' : ''}`}
                  />
                  {errors.alternative_street_address?.message && (
                    <ErrorMessage error={errors.alternative_street_address.message} />
                  )}
                </div>
              </div>

              <div className="sm:col-span-2 sm:col-start-1">
                <QuotationLabel name="city" text="Town / City" />
                <div className="mt-2">
                  <input
                    type="text"
                    id="city"
                    defaultValue={data?.data.city}
                    {...register('city')}
                    className="form-class"
                  />
                  {errors.city?.message && <ErrorMessage error={errors.city.message} />}
                </div>
              </div>

              <div className="sm:col-span-2">
                <QuotationLabel text="County" name="province" />
                <div className="mt-2">
                  <input
                    type="text"
                    id="province"
                    defaultValue={data?.data.province}
                    {...register('province')}
                    className="form-class"
                  />
                  {errors.province?.message && <ErrorMessage error={errors.province.message} />}
                </div>
              </div>

              <div className="sm:col-span-2">
                <QuotationLabel name="postal_code" text="Postal Code" />
                <div className="mt-2">
                  <input
                    type="text"
                    defaultValue={data?.data.postal_code}
                    id="postal_code"
                    {...register('postal_code')}
                    className="form-class"
                  />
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

export default EditCustomer;
