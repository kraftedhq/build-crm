import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { LoadingButton } from '../../components/Buttons';
import { TableData, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePostRequest from '../../hooks/usePostRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const tabs = ['Warehouse Inventory', 'Stock In / Out', 'Project Allocation'] as const;
type Tab = (typeof tabs)[number];

const Inventory: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('Warehouse Inventory');

  const inventory = useGetRequest('inventory', 'inventory');
  const warehouses = useGetRequest('inventory/warehouses', 'warehouses');
  const movements = useGetRequest('inventory/movements', 'stock-movements');
  const allocations = useGetRequest('inventory/allocations', 'material-allocations');
  const materials = useGetRequest('material-prices?page=1&limit=100', 'materials');
  const quotations = useGetRequest('quotations?page=1&limit=100', 'quotations');

  const createWarehouse = usePostRequest({ url: 'inventory/warehouses', queryKey: 'warehouses' });
  const recordMovement = usePostRequest({ url: 'inventory/movements', queryKey: 'stock-movement' });
  const allocateMaterials = usePostRequest({ url: 'inventory/allocations', queryKey: 'material-allocations' });

  const [warehouse, setWarehouse] = useState({ name: '', location: '' });
  const [movement, setMovement] = useState({
    material_number: '',
    warehouse_number: '',
    movement_type: 'IN',
    quantity: '',
    reference: '',
    notes: ''
  });
  const [allocation, setAllocation] = useState({
    project_number: '',
    material_number: '',
    warehouse_number: '',
    quantity: ''
  });

  const submitWarehouse = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await createWarehouse.mutateAsync(warehouse);
      notifySuccess('Warehouse created successfully');
      setWarehouse({ name: '', location: '' });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Warehouse could not be created');
    }
  };

  const submitMovement = async (event: React.FormEvent) => {
    event.preventDefault();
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
    }
  };

  const submitAllocation = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await allocateMaterials.mutateAsync({ ...allocation, quantity: Number(allocation.quantity) });
      notifySuccess('Materials allocated successfully');
      setAllocation({ project_number: '', material_number: '', warehouse_number: '', quantity: '' });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Materials could not be allocated');
    }
  };

  const inputClass = 'input-class mt-2';

  return (
    <DefaultLayout>
      <div className="mb-6 flex items-center">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 rounded-full bg-white p-3 hover:bg-gray-200"
          aria-label="Go back">
          <ArrowLeftIcon className="h-4" />
        </button>
        <h2 className="text-base font-bold text-black">Inventory Management</h2>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`rounded px-4 py-2 text-sm font-medium ${tab === item ? 'bg-primary text-white' : 'bg-white text-black hover:bg-gray-100'}`}>
            {item}
          </button>
        ))}
      </div>

      {tab === 'Warehouse Inventory' && (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="rounded-sm border border-stroke bg-white p-6 xl:col-span-4">
            <h3 className="mb-5 font-bold text-black">Add Warehouse</h3>
            <form onSubmit={submitWarehouse}>
              <label className="mb-4 block text-sm font-medium text-black">
                Name
                <input
                  required
                  value={warehouse.name}
                  onChange={(e) => setWarehouse({ ...warehouse, name: e.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Location
                <input
                  value={warehouse.location}
                  onChange={(e) => setWarehouse({ ...warehouse, location: e.target.value })}
                  className={inputClass}
                />
              </label>
              <LoadingButton text="Save Warehouse" loading={createWarehouse.isPending} />
            </form>
            <h3 className="mb-3 mt-8 font-bold text-black">Warehouses</h3>
            {warehouses.data?.data?.map((item: any) => (
              <div key={item.number} className="border-t py-3 text-sm">
                <b>{item.name}</b>
                {item.location ? ` — ${item.location}` : ''}
              </div>
            ))}
            {warehouses.data?.data?.length === 0 && (
              <TableNoData colSpan={3} title="No warehouses found" description="Add a warehouse to get started." />
            )}
          </div>
          <div className="xl:col-span-8">
            <TableContainer>
              <thead>
                <tr>
                  <TableHeader>Material</TableHeader>
                  <TableHeader>Warehouse</TableHeader>
                  <TableHeader>Quantity</TableHeader>
                  <TableHeader>Status</TableHeader>
                </tr>
              </thead>
              <tbody>
                {inventory.data?.data?.map((item: any) => (
                  <tr key={item.number}>
                    <TableData>{item.material_name || '-'}</TableData>
                    <TableData>{item.warehouse_name || '-'}</TableData>
                    <TableData>{item.quantity}</TableData>
                    <TableData>
                      <span className={item.low_stock ? 'text-danger' : 'text-success'}>
                        {item.low_stock ? 'Low stock' : 'In stock'}
                      </span>
                    </TableData>
                  </tr>
                ))}
                {inventory.data?.data?.length === 0 && (
                  <TableNoData
                    colSpan={5}
                    title="No inventory items"
                    description="Add an inventory item to start tracking stock."
                  />
                )}
              </tbody>
            </TableContainer>
          </div>
        </div>
      )}

      {tab === 'Stock In / Out' && (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="rounded-sm border border-stroke bg-white p-6 xl:col-span-4">
            <h3 className="mb-5 font-bold text-black">Record Stock Movement</h3>
            <form onSubmit={submitMovement}>
              <label className="mb-4 block text-sm font-medium text-black">
                Material
                <select
                  required
                  value={movement.material_number}
                  onChange={(e) => setMovement({ ...movement, material_number: e.target.value })}
                  className={inputClass}>
                  <option value="">Select material</option>
                  {materials.data?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Warehouse
                <select
                  required
                  value={movement.warehouse_number}
                  onChange={(e) => setMovement({ ...movement, warehouse_number: e.target.value })}
                  className={inputClass}>
                  <option value="">Select warehouse</option>
                  {warehouses.data?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Movement
                <select
                  value={movement.movement_type}
                  onChange={(e) => setMovement({ ...movement, movement_type: e.target.value })}
                  className={inputClass}>
                  <option value="IN">Stock In</option>
                  <option value="OUT">Stock Out</option>
                </select>
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Quantity
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={movement.quantity}
                  onChange={(e) => setMovement({ ...movement, quantity: e.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Reference
                <input
                  value={movement.reference}
                  onChange={(e) => setMovement({ ...movement, reference: e.target.value })}
                  className={inputClass}
                />
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Notes
                <textarea
                  value={movement.notes}
                  onChange={(e) => setMovement({ ...movement, notes: e.target.value })}
                  className={inputClass}
                />
              </label>
              <LoadingButton text="Record Movement" loading={recordMovement.isPending} />
            </form>
          </div>
          <div className="xl:col-span-8">
            <TableContainer>
              <thead>
                <tr>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Material</TableHeader>
                  <TableHeader>Warehouse</TableHeader>
                  <TableHeader>Type</TableHeader>
                  <TableHeader>Quantity</TableHeader>
                  <TableHeader>Reference</TableHeader>
                </tr>
              </thead>
              <tbody>
                {movements.data?.data?.map((item: any) => (
                  <tr key={item.number}>
                    <TableData>{item.movement_date?.substring(0, 10)}</TableData>
                    <TableData>{item.material_name}</TableData>
                    <TableData>{item.warehouse_name}</TableData>
                    <TableData>{item.movement_type}</TableData>
                    <TableData>{item.quantity}</TableData>
                    <TableData>{item.reference || '-'}</TableData>
                  </tr>
                ))}
                {movements.data?.data?.length === 0 && (
                  <TableNoData
                    colSpan={6}
                    title="No stock movements"
                    description="Record stock in or stock out to see it here."
                  />
                )}
              </tbody>
            </TableContainer>
          </div>
        </div>
      )}

      {tab === 'Project Allocation' && (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="rounded-sm border border-stroke bg-white p-6 xl:col-span-4">
            <h3 className="mb-5 font-bold text-black">Allocate Material to Project</h3>
            <form onSubmit={submitAllocation}>
              <label className="mb-4 block text-sm font-medium text-black">
                Project / Quotation
                <select
                  required
                  value={allocation.project_number}
                  onChange={(e) => setAllocation({ ...allocation, project_number: e.target.value })}
                  className={inputClass}>
                  <option value="">Select project</option>
                  {quotations.data?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.generated_quotation_number || item.number}
                    </option>
                  ))}
                </select>
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Material
                <select
                  required
                  value={allocation.material_number}
                  onChange={(e) => setAllocation({ ...allocation, material_number: e.target.value })}
                  className={inputClass}>
                  <option value="">Select material</option>
                  {materials.data?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Warehouse
                <select
                  required
                  value={allocation.warehouse_number}
                  onChange={(e) => setAllocation({ ...allocation, warehouse_number: e.target.value })}
                  className={inputClass}>
                  <option value="">Select warehouse</option>
                  {warehouses.data?.data?.map((item: any) => (
                    <option key={item.number} value={item.number}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="mb-4 block text-sm font-medium text-black">
                Quantity
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={allocation.quantity}
                  onChange={(e) => setAllocation({ ...allocation, quantity: e.target.value })}
                  className={inputClass}
                />
              </label>
              <LoadingButton text="Allocate Materials" loading={allocateMaterials.isPending} />
            </form>
          </div>
          <div className="xl:col-span-8">
            <TableContainer>
              <thead>
                <tr>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Project</TableHeader>
                  <TableHeader>Material</TableHeader>
                  <TableHeader>Warehouse</TableHeader>
                  <TableHeader>Quantity</TableHeader>
                  <TableHeader>Status</TableHeader>
                </tr>
              </thead>
              <tbody>
                {allocations.data?.data?.map((item: any) => (
                  <tr key={item.number}>
                    <TableData>{item.allocation_date?.substring(0, 10)}</TableData>
                    <TableData>{item.project_number}</TableData>
                    <TableData>{item.material_name}</TableData>
                    <TableData>{item.warehouse_name}</TableData>
                    <TableData>{item.quantity}</TableData>
                    <TableData>{item.status}</TableData>
                  </tr>
                ))}
                {allocations.data?.data?.length === 0 && (
                  <TableNoData
                    colSpan={6}
                    title="No project allocations"
                    description="Allocate materials to a project to see it here."
                  />
                )}
              </tbody>
            </TableContainer>
          </div>
        </div>
      )}
    </DefaultLayout>
  );
};

export default Inventory;
