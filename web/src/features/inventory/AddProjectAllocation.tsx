import { useState } from 'react';

import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const AddProjectAllocation: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [allocation, setAllocation] = useState({
    project_number: '',
    material_number: '',
    warehouse_number: '',
    quantity: ''
  });
  const {
    data: warehouseData,
    isLoading: warehousesLoading,
    isError: warehousesError
  } = useGetRequest('inventory/warehouses', 'warehouses');
  const {
    data: materialData,
    isLoading: materialsLoading,
    isError: materialsError
  } = useGetRequest('material-prices?page=1&limit=100', 'materials');
  const {
    data: quotationData,
    isLoading: quotationsLoading,
    isError: quotationsError
  } = useGetRequest('quotations?page=1&limit=100', 'quotations');
  const allocateMaterials = usePostRequest({ url: 'inventory/allocations', queryKey: 'material-allocations' });
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await allocateMaterials.mutateAsync({ ...allocation, quantity: Number(allocation.quantity) });
      notifySuccess('Materials allocated successfully');
      setAllocation({ project_number: '', material_number: '', warehouse_number: '', quantity: '' });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Materials could not be allocated');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Allocate Materials to Project" primary={false} />
      <div className="z-0 bg-white pb-2.5 text-black sm:px-7.5 xl:pb-1">
        <div className="flex w-full flex-col lg:w-8/12">
          <form onSubmit={submit}>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel required name="project_number" text="Project / Quotation" />
                <select
                  required
                  value={allocation.project_number}
                  onChange={(e) => setAllocation({ ...allocation, project_number: e.target.value })}
                  className="input-class mt-2">
                  <option value="">Select project</option>
                  {quotationData?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.generated_quotation_number || item.number}
                    </option>
                  ))}
                </select>
                {quotationsLoading && <p className="mt-2 text-sm text-bodydark2">Loading projects...</p>}
                {quotationsError && <p className="mt-2 text-sm text-danger">Projects could not be loaded.</p>}
                {!quotationsLoading && !quotationsError && quotationData?.data?.length === 0 && (
                  <p className="mt-2 text-sm text-warning">No projects available.</p>
                )}
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel required name="material_number" text="Material" />
                <select
                  required
                  value={allocation.material_number}
                  onChange={(e) => setAllocation({ ...allocation, material_number: e.target.value })}
                  className="input-class mt-2">
                  <option value="">Select material</option>
                  {materialData?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {materialsLoading && <p className="mt-2 text-sm text-bodydark2">Loading materials...</p>}
                {materialsError && <p className="mt-2 text-sm text-danger">Materials could not be loaded.</p>}
                {!materialsLoading && !materialsError && materialData?.data?.length === 0 && (
                  <p className="mt-2 text-sm text-warning">No materials available.</p>
                )}
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel required name="warehouse_number" text="Warehouse" />
                <select
                  required
                  value={allocation.warehouse_number}
                  onChange={(e) => setAllocation({ ...allocation, warehouse_number: e.target.value })}
                  className="input-class mt-2">
                  <option value="">Select warehouse</option>
                  {warehouseData?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.name}
                    </option>
                  ))}
                </select>
                {warehousesLoading && <p className="mt-2 text-sm text-bodydark2">Loading warehouses...</p>}
                {warehousesError && <p className="mt-2 text-sm text-danger">Warehouses could not be loaded.</p>}
                {!warehousesLoading && !warehousesError && warehouseData?.data?.length === 0 && (
                  <p className="mt-2 text-sm text-warning">No warehouses available. Add a warehouse first.</p>
                )}
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel required name="quantity" text="Quantity" />
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={allocation.quantity}
                  onChange={(e) => setAllocation({ ...allocation, quantity: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
            </div>
            <LoadingButton text="Allocate Materials" loading={loading} />
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AddProjectAllocation;
