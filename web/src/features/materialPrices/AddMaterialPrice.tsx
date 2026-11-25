import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import Breadcrumb from '../../components/Breadcrumb';
import { QuotationLabel } from '../../components/Forms';

import { useState } from 'react';
import { LoadingButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { notifyError, notifySuccess } from '../../components/toasts';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { MaterialSchema } from '../../types/schemas';

type Inputs = z.infer<typeof MaterialSchema>;

const AddMaterialPrice = () => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<Inputs>({
    resolver: zodResolver(MaterialSchema)
  });

  const { mutateAsync } = usePostRequest({
    url: 'material-prices',
    queryKey: 'material-prices'
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await mutateAsync(data);
      notifySuccess('Material created price successfully');
      reset();
    } catch (error: any) {
      notifyError(error.message);
    }
    setLoading(false);
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Create a Material Price" primary={false} />

      <div className="z-0 bg-white pb-2.5 text-black  sm:px-7.5 xl:pb-1">
        <div className=" flex w-full flex-col lg:w-8/12">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel text="Name" name="name" required />
                <div className="mt-2">
                  <input
                    type="text"
                    id="name"
                    {...register('name')}
                    className={`input-class ${errors.name ? 'border-red-500' : ''}`}
                  />
                  {errors.name?.message && <ErrorMessage error={errors.name.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel text="Unit Price ( £ )" name="unit_cost" />
                <div className="mt-2">
                  <input
                    onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                    type="number"
                    min={0}
                    step={'any'}
                    placeholder="0"
                    id="unit_cost"
                    {...register('unit_cost')}
                    className={`input-class ${errors.unit_cost ? 'border-red-500' : ''}`}
                  />
                  {errors.unit_cost?.message && <ErrorMessage error={errors.unit_cost.message} />}
                </div>
              </div>
            </div>

            <LoadingButton loading={loading} text="Save" />
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AddMaterialPrice;
