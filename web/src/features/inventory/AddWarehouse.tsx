import { useState } from 'react';

import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const AddWarehouse: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [warehouse, setWarehouse] = useState({ name: '', location: '' });
  const createWarehouse = usePostRequest({ url: 'inventory/warehouses', queryKey: 'warehouses' });

  const submitWarehouse = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await createWarehouse.mutateAsync(warehouse);
      notifySuccess('Warehouse created successfully');
      setWarehouse({ name: '', location: '' });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Warehouse could not be created');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Create Warehouse" primary={false} />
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
            </div>
            <LoadingButton text="Save Warehouse" loading={loading} />
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AddWarehouse;
