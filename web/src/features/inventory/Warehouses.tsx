import { FeaturePageHeader } from '../../components/FeaturePageHeader';

import { TableLoader } from '../../components/Loaders/TableLoader';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const Warehouses: React.FC = () => {
  const {
    data: warehouseData,
    isLoading: warehousesLoading,
    isError: warehousesError
  } = useGetRequest('inventory/warehouses', 'warehouses');

  return (
    <DefaultLayout>
      <FeaturePageHeader
        title="Warehouses"
        createTo="/dashboard/inventory/warehouses/create-new"
        createLabel="Add Warehouse"
      />

      <TableContainer>
        <thead>
          <tr className="bg-gray-2 text-left">
            <TableHeader>Name</TableHeader>
            <TableHeader>Location</TableHeader>
          </tr>
        </thead>
        <tbody>
          {warehousesLoading && <TableLoader />}
          {warehousesError && <TableError />}
          {!warehousesLoading &&
            !warehousesError &&
            warehouseData?.data?.map((item: any) => (
              <tr key={item.number}>
                <TableData>{item.name}</TableData>
                <TableData>{item.location || '-'}</TableData>
              </tr>
            ))}
          {!warehousesLoading &&
            !warehousesError &&
            (!Array.isArray(warehouseData?.data) || warehouseData.data.length === 0) && (
              <TableNoData
                colSpan={2}
                title="No warehouses found"
                description="Add a warehouse before creating inventory items."
              />
            )}
        </tbody>
      </TableContainer>
    </DefaultLayout>
  );
};

export default Warehouses;
