import { useParams } from 'react-router-dom';

import Breadcrumb from '../../components/Breadcrumb';
import { TableData, TableHeader } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const WarehouseDetails: React.FC = () => {
  const { number } = useParams();
  const { data, isLoading, isError } = useGetRequest(`inventory/warehouses/${number}`, 'warehouse-details');

  const warehouse = data?.warehouse;

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Warehouse Details" primary={false} />
      {isLoading && <p className="p-6">Loading warehouse details...</p>}
      {isError && <p className="p-6 text-danger">Failed to load warehouse details.</p>}
      {!isLoading && !isError && warehouse && (
        <TableContainer>
          <thead>
            <tr>
              <TableHeader>Detail</TableHeader>
              <TableHeader>Value</TableHeader>
            </tr>
          </thead>
          <tbody>
            <tr>
              <TableData>Name</TableData>
              <TableData>{warehouse.name}</TableData>
            </tr>
            <tr>
              <TableData>Location</TableData>
              <TableData>{warehouse.location || '-'}</TableData>
            </tr>
            <tr>
              <TableData>Total Square Metres</TableData>
              <TableData>{Number(warehouse.total_square_metres || 0).toLocaleString()} m²</TableData>
            </tr>
            <tr>
              <TableData>Inventory Item Types</TableData>
              <TableData>{data.inventory_item_count}</TableData>
            </tr>
            <tr>
              <TableData>Total Stock Quantity</TableData>
              <TableData>{Number(data.total_stock_quantity || 0).toLocaleString()}</TableData>
            </tr>
          </tbody>
        </TableContainer>
      )}
    </DefaultLayout>
  );
};

export default WarehouseDetails;
