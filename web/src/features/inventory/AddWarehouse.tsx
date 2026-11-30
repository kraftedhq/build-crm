import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePatchRequest from '../../hooks/usePatchRequest';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const AddWarehouse: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [warehouse, setWarehouse] = useState({ name: '', location: '', total_square_metres: '' });
  const { number } = useParams();
  const navigate = useNavigate();
  const createWarehouse = usePostRequest({ url: 'inventory/warehouses', queryKey: 'warehouses' });
  const updateWarehouse = usePatchRequest<any>({ url: `inventory/warehouses/${number}`, queryKey: 'warehouses' });
  const warehouseDetails = useGetRequest(
    number ? `inventory/warehouses/${number}` : 'inventory/warehouses',
    'warehouse-details'
  );

  useEffect(() => {
    if (number && warehouseDetails.data?.warehouse) {
      const warehouseData = warehouseDetails.data.warehouse;
      setWarehouse({
        name: warehouseData.name || '',
        location: warehouseData.location || '',
        total_square_metres: String(warehouseData.total_square_metres || '')
      });
    }
  }, [number, warehouseDetails.data]);

  const submitWarehouse = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      if (number) {
        await updateWarehouse.mutateAsync({
          name: warehouse.name,
          location: warehouse.location,
          total_square_metres: Number(warehouse.total_square_metres || 0)
        });
        notifySuccess('Warehouse updated successfully');
      } else {
        await createWarehouse.mutateAsync({
          name: warehouse.name,
          location: warehouse.location,
          total_square_metres: Number(warehouse.total_square_metres || 0)
        });
        notifySuccess('Warehouse created successfully');
      }
      setWarehouse({ name: '', location: '', total_square_metres: '' });
      navigate('/dashboard/inventory/warehouses');
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Warehouse could not be saved');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName={number ? 'Edit Warehouse' : 'Create Warehouse'} primary={false} />
      <div className="z-0 bg-white pb-2.5 text-black sm:px-7.5 xl:pb-1">
        <div className="flex w-full flex-col lg:w-8/12">
          <form onSubmit={submitWarehouse}>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel required name="name" text="Name" />
                <input
                  required
                  id="name"
                  value={warehouse.name}
                  onChange={(e) => setWarehouse({ ...warehouse, name: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="location" text="Location" />
                <input
                  id="location"
                  value={warehouse.location}
                  onChange={(e) => setWarehouse({ ...warehouse, location: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="total_square_metres" text="Total Square Metres" />
                <input
                  id="total_square_metres"
                  value={warehouse.total_square_metres}
                  onChange={(e) => setWarehouse({ ...warehouse, total_square_metres: e.target.value })}
                  className="input-class mt-2"
                  type="number"
                />
              </div>
            </div>
            <LoadingButton text={number ? 'Update Warehouse' : 'Save Warehouse'} loading={loading} />
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AddWarehouse;
