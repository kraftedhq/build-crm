import { useState } from 'react';

import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { QuotationLabel } from '../../components/Forms';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const AddStockMovement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [movement, setMovement] = useState({
    material_number: '',
    warehouse_number: '',
    movement_type: 'IN',
    quantity: '',
    reference: '',
    notes: ''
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
  const recordMovement = usePostRequest({ url: 'inventory/movements', queryKey: 'stock-movement' });
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await recordMovement.mutateAsync({ ...movement, quantity: Number(movement.quantity) });
      notifySuccess('Stock movement recorded successfully');
      setMovement({
        material_number: '',
        warehouse_number: '',
        movement_type: 'IN',
        quantity: '',
        reference: '',
        notes: ''
      });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Stock movement could not be recorded');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Record Stock Movement" primary={false} />
      <div className="z-0 bg-white pb-2.5 text-black sm:px-7.5 xl:pb-1">
        <div className="flex w-full flex-col lg:w-8/12">
          <form onSubmit={submit}>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel required name="material_number" text="Material" />
                <select
                  required
                  value={movement.material_number}
                  onChange={(e) => setMovement({ ...movement, material_number: e.target.value })}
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
                  value={movement.warehouse_number}
                  onChange={(e) => setMovement({ ...movement, warehouse_number: e.target.value })}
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
                <QuotationLabel required name="movement_type" text="Movement" />
                <select
                  value={movement.movement_type}
                  onChange={(e) => setMovement({ ...movement, movement_type: e.target.value })}
                  className="input-class mt-2">
                  <option value="IN">Stock In</option>
                  <option value="OUT">Stock Out</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel required name="quantity" text="Quantity" />
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={movement.quantity}
                  onChange={(e) => setMovement({ ...movement, quantity: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="reference" text="Reference" />
                <input
                  value={movement.reference}
                  onChange={(e) => setMovement({ ...movement, reference: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
              <div className="sm:col-span-3">
                <QuotationLabel name="notes" text="Notes" />
                <textarea
                  value={movement.notes}
                  onChange={(e) => setMovement({ ...movement, notes: e.target.value })}
                  className="input-class mt-2"
                />
              </div>
            </div>
            <LoadingButton text="Record Movement" loading={loading} />
          </form>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default AddStockMovement;
