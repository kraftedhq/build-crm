import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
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

const schema = z.object({
  material_number: z.string().min(1, 'Material is required'),
  warehouse_number: z.string().min(1, 'Warehouse is required'),
  quantity: z.coerce.number().min(0, 'Quantity must not be negative'),
  reorder_level: z.coerce.number().min(0, 'Reorder level must not be negative')
});

type Inputs = z.infer<typeof schema>;

const EditInventoryItem: React.FC = () => {
  const { number } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const {
    data: itemData,
    isLoading: itemLoading,
    isError: itemError
  } = useGetRequest(`inventory/${number}`, `inventory-${number}`);
  const {
    data: materialData,
    isLoading: materialsLoading,
    isError: materialsError
  } = useGetRequest('material-prices?page=1&limit=100', 'materials');
  const {
    data: warehouseData,
    isLoading: warehousesLoading,
    isError: warehousesError
  } = useGetRequest('inventory/warehouses', 'warehouses');
  const updateItem = usePatchRequest<Inputs>({ url: `inventory/${number}`, queryKey: 'inventory' });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<Inputs>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (itemData?.data) {
      reset({
        material_number: itemData.data.material_number,
        warehouse_number: itemData.data.warehouse_number,
        quantity: itemData.data.quantity,
        reorder_level: itemData.data.reorder_level
      });
    }
  }, [itemData, reset]);

  const onSubmit = async (data: Inputs) => {
    setLoading(true);
    try {
      await updateItem.mutateAsync(data);
      notifySuccess('Inventory item updated successfully');
      navigate('/dashboard/inventory/warehouse');
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Inventory item could not be updated');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Edit Inventory Item" primary={false} />
      <div className="z-0 bg-white pb-2.5 text-black sm:px-7.5 xl:pb-1">
        {itemLoading && <Loader />}
        {itemError && <p className="mt-6 text-danger">Inventory item could not be loaded.</p>}

        {!itemLoading && !itemError && itemData?.data && (
          <div className="flex w-full flex-col lg:w-8/12">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <QuotationLabel required name="material_number" text="Material" />
                  <select id="material_number" {...register('material_number')} className="input-class mt-2">
                    <option value="">Select material</option>
                    {materialData?.data?.map((item: any) => (
                      <option key={item.number} value={item.number}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  {errors.material_number?.message && <ErrorMessage error={errors.material_number.message} />}
                  {materialsLoading && <p className="mt-2 text-sm text-bodydark2">Loading materials...</p>}
                  {materialsError && <p className="mt-2 text-sm text-danger">Materials could not be loaded.</p>}
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel required name="warehouse_number" text="Warehouse" />
                  <select id="warehouse_number" {...register('warehouse_number')} className="input-class mt-2">
                    <option value="">Select warehouse</option>
                    {warehouseData?.data?.map((item: any) => (
                      <option key={item.number} value={item.number}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                  {errors.warehouse_number?.message && <ErrorMessage error={errors.warehouse_number.message} />}
                  {warehousesLoading && <p className="mt-2 text-sm text-bodydark2">Loading warehouses...</p>}
                  {warehousesError && <p className="mt-2 text-sm text-danger">Warehouses could not be loaded.</p>}
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel required name="quantity" text="Quantity" />
                  <input
                    id="quantity"
                    type="number"
                    min="0"
                    step="0.01"
                    {...register('quantity')}
                    className="input-class mt-2"
                  />
                  {errors.quantity?.message && <ErrorMessage error={errors.quantity.message} />}
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel required name="reorder_level" text="Reorder Level" />
                  <input
                    id="reorder_level"
                    type="number"
                    min="0"
                    step="0.01"
                    {...register('reorder_level')}
                    className="input-class mt-2"
                  />
                  {errors.reorder_level?.message && <ErrorMessage error={errors.reorder_level.message} />}
                </div>
              </div>
              <LoadingButton text="Save Inventory Item" loading={loading} />
            </form>
          </div>
        )}
      </div>
    </DefaultLayout>
  );
};

export default EditInventoryItem;
