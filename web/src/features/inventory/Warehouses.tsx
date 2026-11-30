import { useState } from 'react';

import { FeaturePageHeader } from '../../components/FeaturePageHeader';

import EntityActions from '../../components/Actions';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { notifyError, notifySuccess } from './../../components/toasts';

const Warehouses: React.FC = () => {
  const {
    data: warehouseData,
    isLoading: warehousesLoading,
    isError: warehousesError
  } = useGetRequest('inventory/warehouses', 'warehouses');

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');

  const deleteWarehouse = useDeleteRequest('warehouses', `inventory/warehouses/${selected}`);

  const confirmDelete = async () => {
    try {
      await deleteWarehouse.mutateAsync();
      notifySuccess('Warehouse deleted successfully');
      setShowModal(false);
      setSelected('');
    } catch (error) {
      notifyError(error instanceof Error ? error.message : 'Warehouse could not be deleted');
    }
  };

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
            <TableHeader>Total Square Metres</TableHeader>
            <TableHeader>Actions</TableHeader>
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
                <TableData>{Number(item.total_square_metres || 0).toLocaleString()} m²</TableData>
                <TableData>
                  <EntityActions
                    detailsUrl={`${item.number}`}
                    editUrl={`edit/${item.number}`}
                    onTrashClick={() => {
                      setSelected(item.number);
                      setShowModal(true);
                    }}
                  />
                </TableData>
              </tr>
            ))}
          {!warehousesLoading &&
            !warehousesError &&
            (!Array.isArray(warehouseData?.data) || warehouseData.data.length === 0) && (
              <TableNoData
                colSpan={4}
                title="No warehouses found"
                description="Add a warehouse before creating inventory items."
              />
            )}
        </tbody>
      </TableContainer>

      {showModal && (
        <DeleteModal handleShow={() => setShowModal(false)} handleClick={confirmDelete} title="Delete warehouse" />
      )}
    </DefaultLayout>
  );
};

export default Warehouses;
