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
import { Loader } from '../../components/Loaders/TableLoader';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePatchRequest from '../../hooks/usePatchRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { MaterialSchema } from '../../types/schemas';

type Inputs = z.infer<typeof MaterialSchema>;

const EditMaterialPrice = () => {
  const { number } = useParams();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useGetRequest(`material-prices/${number}`, `material-prices-${number}`);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<Inputs>({
    defaultValues: {
      name: data?.data.name,
      unit_cost: data?.data.unit_cost
    },
    resolver: zodResolver(MaterialSchema)
  });

  const { mutateAsync } = usePatchRequest({
    url: `material-prices/${number}`,
    queryKey: `material-prices-${number}`
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    queryClient.invalidateQueries({ queryKey: ['material-prices'] });
    queryClient.invalidateQueries({ queryKey: ['material-prices-search'] });
    queryClient.invalidateQueries({ queryKey: [`material-prices-${number}`] });

    try {
      await mutateAsync(data);
      notifySuccess('Material price updated successfully');

      reset();
    } catch (error: any) {
      notifyError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Edit Material Price" primary={false} />

      <div className="max-w-full overflow-x-auto">
        {isLoading && <Loader />}
        {isError && <p>An error ocurred</p>}
        {data?.data === null && <p>No data</p>}

        <div className="z-0 bg-white pb-2.5 text-black  sm:px-7.5 xl:pb-1">
          <div className=" flex w-full flex-col lg:w-8/12">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <QuotationLabel text="Name" name="name" required />
                  <div className="mt-2">
                    <input
                      type="text"
                      defaultValue={data?.data.name}
                      id="name"
                      {...register('name')}
                      className={`input-class ${errors.name ? 'border-red-500' : ''}`}
                    />
                    {errors.name?.message && <ErrorMessage error={errors.name.message} />}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel text="Unit Price" name="unit_cost" />
                  <div className="mt-2">
                    <input
                      onWheel={(e) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step={'any'}
                      defaultValue={data?.data.unit_cost}
                      id="unit_cost"
                      {...register('unit_cost')}
                      className={`input-class ${errors.unit_cost ? 'border-red-500' : ''}`}
                    />
                    {errors.unit_cost?.message && <ErrorMessage error={errors.unit_cost.message} />}
                  </div>
                </div>
              </div>

              <LoadingButton text="Save" loading={loading} />
            </form>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default EditMaterialPrice;
