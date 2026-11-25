import Pagination from '@mui/material/Pagination';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { useSearchParams } from 'react-router-dom';
import EntityActions from '../../components/Actions';
import Breadcrumb from '../../components/Breadcrumb';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { TableData, TableError, TableHeader, TableRow } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { MaterialPrice } from '../../types';

const MaterialSearchResults = () => {
  const [searchParams] = useSearchParams();

  const searchTerm = searchParams.get('search_term');

  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const [limit] = useState(20);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const { data, isError, isLoading } = useGetRequest(
    `material-prices/search?query=${searchTerm}`,
    `material-prices-search`,
    {
      page
    }
  );

  const queryClient = useQueryClient();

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

    queryClient.refetchQueries({ queryKey: ['material-prices-search'], type: 'active' });
    queryClient.invalidateQueries({ queryKey: ['material-prices-search'] });
  };

  useEffect(() => {
    if (data?.total) {
      const calculatedTotalPages = Math.ceil(data.total / limit);
      setTotalPages(calculatedTotalPages);
    }
  }, [data, limit]);

  return (
    <DefaultLayout>
      <Breadcrumb primary={false} pageName="Material Price Search Results" />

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
          {data?.data === null && <tr className="p-4">No results found</tr>}

          {data?.data?.map((materialPrice: MaterialPrice) => (
            <tr key={materialPrice.number}>
              <TableData>{materialPrice.name}</TableData>
              <TableData>{materialPrice.unit_cost}</TableData>

              <TableData>
                <EntityActions
                  onTrashClick={() => {
                    setShowModal(!showModal);
                    setSelected(materialPrice.number);
                  }}
                  editUrl={`/dashboard/material-prices/edit/${materialPrice.number}`}
                  detailsUrl={`/dashboard/material-prices/${materialPrice.number}`}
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

export default MaterialSearchResults;
