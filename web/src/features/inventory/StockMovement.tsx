import { FeaturePageHeader } from '../../components/FeaturePageHeader';

import { TableLoader } from '../../components/Loaders/TableLoader';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const StockMovement: React.FC = () => {
  const {
    data: movementData,
    isLoading: movementsLoading,
    isError: movementsError
  } = useGetRequest('inventory/movements', 'stock-movements');

  return (
    <DefaultLayout>
      <FeaturePageHeader
        title="Stock In / Stock Out"
        createTo="/dashboard/inventory/stock-movement/create-new"
        createLabel="Record Movement"
      />
      <TableContainer>
        <thead>
          <tr className="bg-gray-2 text-left">
            <TableHeader>Date</TableHeader>
            <TableHeader>Material</TableHeader>
            <TableHeader>Warehouse</TableHeader>
            <TableHeader>Type</TableHeader>
            <TableHeader>Quantity</TableHeader>
            <TableHeader>Reference</TableHeader>
          </tr>
        </thead>
        <tbody>
          {movementsLoading && <TableLoader />}
          {movementsError && <TableError />}
          {!movementsLoading &&
            !movementsError &&
            movementData?.data?.map((item: any) => (
              <tr key={item.number}>
                <TableData>{item.movement_date?.substring(0, 10)}</TableData>
                <TableData>{item.material_name}</TableData>
                <TableData>{item.warehouse_name}</TableData>
                <TableData>{item.movement_type}</TableData>
                <TableData>{item.quantity}</TableData>
                <TableData>{item.reference || '-'}</TableData>
              </tr>
            ))}
          {!movementsLoading &&
            !movementsError &&
            (!Array.isArray(movementData?.data) || movementData.data.length === 0) && (
              <TableNoData
                colSpan={6}
                title="No stock movements"
                description="Record a stock in or stock out movement to see it here."
              />
            )}
        </tbody>
      </TableContainer>
    </DefaultLayout>
  );
};

export default StockMovement;
