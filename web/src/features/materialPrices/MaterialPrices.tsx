import Pagination from '@mui/material/Pagination';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import EntityActions from '../../components/Actions';
import { FeaturePageHeader } from '../../components/FeaturePageHeader';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { TableData, TableError, TableHeader, TableNoData, TableRow } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { MaterialPrice } from '../../types';

const MaterialPrices = () => {
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const [limit] = useState(10);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const queryClient = useQueryClient();

  const { data, isError, isLoading } = useGetRequest(`material-prices?page=${page}&limit=${limit}`, `material-prices`, {
    page
  });

  const deleteMaterialPrice = useDeleteRequest('material-prices', `material-prices/${selected}`);

  const handleDelete = async () => {
    try {
      await deleteMaterialPrice.mutateAsync();
      setShowModal(false);
      notifySuccess('Material price deleted');
    } catch (err) {
      notifyError('Material price not deleted');
      setShowModal(false);
    }
  };

  const handleChange = (_event: any, value: any) => {
    if (value === page) return;

    setPage(value);

    queryClient.refetchQueries({ queryKey: ['material-prices'], type: 'active' });
    queryClient.invalidateQueries({ queryKey: ['material-prices'] });
  };

  useEffect(() => {
    if (data?.total) {
      const calculatedTotalPages = Math.ceil(data.total / limit);
      setTotalPages(calculatedTotalPages);
    }
  }, [data, limit]);

  return (
    <DefaultLayout>
      <FeaturePageHeader
        title="Material Prices"
        createTo="create-new"
        createLabel="Create New"
        searchPlaceholder="Search materials"
        searchUrl="q"
        searchQueryKey="material-prices-search"
      />

      {/* Delete a material price */}
      {showModal && (
        <DeleteModal
          handleClick={handleDelete}
          title="Delete Material Price"
          handleShow={() => setShowModal(!showModal)}
        />
      )}
      <TableContainer>
        <thead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader>Unit Cost (£)</TableHeader>
            <TableHeader>Actions</TableHeader>
          </TableRow>
        </thead>

        <tbody>
          {isLoading && <TableLoader />}
          {isError && <TableError />}
          {data?.data === null && <TableNoData />}

          {data?.data?.map((MaterialPrice: MaterialPrice) => (
            <tr key={MaterialPrice.number}>
              <TableData>{MaterialPrice.name}</TableData>
              <TableData>{MaterialPrice.unit_cost}</TableData>

              <TableData>
                <EntityActions
                  onTrashClick={() => {
                    setShowModal(!showModal);
                    setSelected(MaterialPrice.number);
                  }}
                  editUrl={`edit/${MaterialPrice.number}`}
                  detailsUrl={`${MaterialPrice.number}`}
                />
              </TableData>
            </tr>
          ))}
        </tbody>
      </TableContainer>
      <div className=" mb-15 mt-4 flex items-center justify-center ">
        <Pagination count={totalPages} page={page} onChange={handleChange} />
      </div>
    </DefaultLayout>
  );
};

export default MaterialPrices;
