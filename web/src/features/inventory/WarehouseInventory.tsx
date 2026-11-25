import { FeaturePageHeader } from '../../components/FeaturePageHeader';

import { TableLoader } from '../../components/Loaders/TableLoader';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const WarehouseInventory: React.FC = () => {
  const {
    data: inventoryData,
    isLoading: inventoryLoading,
    isError: inventoryError
  } = useGetRequest('inventory', 'inventory');

  return (
    <DefaultLayout>
      <FeaturePageHeader
        title="Warehouse Inventory"
        createTo="/dashboard/inventory/warehouse/create-new"
        createLabel="Add Inventory Item"
      />

      <TableContainer>
        <thead>
          <tr className="bg-gray-2 text-left">
            <TableHeader>Material</TableHeader>
            <TableHeader>Warehouse</TableHeader>
            <TableHeader>Quantity</TableHeader>
            <TableHeader>Reorder Level</TableHeader>
            <TableHeader>Status</TableHeader>
          </tr>
        </thead>
        <tbody>
          {inventoryLoading && <TableLoader />}
          {inventoryError && <TableError />}
          {!inventoryLoading &&
            !inventoryError &&
            inventoryData?.data?.map((item: any) => (
              <tr key={item.number}>
                <TableData>{item.material_name || '-'}</TableData>
                <TableData>{item.warehouse_name || '-'}</TableData>
                <TableData>{item.quantity}</TableData>
                <TableData>{item.reorder_level}</TableData>
                <TableData>
                  <span className={item.low_stock ? 'text-danger' : 'text-success'}>
                    {item.low_stock ? 'Low stock' : 'In stock'}
                  </span>
                </TableData>
              </tr>
            ))}
          {!inventoryLoading && !inventoryError && inventoryData?.data?.length === 0 && (
            <TableNoData
              colSpan={5}
              title="No inventory items"
              description="Add an inventory item to start tracking stock."
            />
          )}
        </tbody>
      </TableContainer>
    </DefaultLayout>
  );
};

export default WarehouseInventory;
