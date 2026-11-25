import Pagination from '@mui/material/Pagination';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { useSearchParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import Actions from '../../components/QuotationActions';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { Quotation } from '../../types';

const QuotationSearchResults = () => {
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const limit = 20;
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get('search_term');

  const { data, isError, isLoading } = useGetRequest(`quotations/search?query=${searchTerm}`, `quotations-search`, {
    page
  });

  const deleteQuotation = useDeleteRequest('quotations', `quotations/${selected}`);

  const handleDelete = async () => {
    try {
      await deleteQuotation.mutateAsync();
      await queryClient.invalidateQueries({ queryKey: ['quotations-search'] });
      setShowModal(false);
      notifySuccess('Quotation deleted');
    } catch (err) {
      notifyError('Quotation not deleted');
      setShowModal(false);
    }
  };

  const handleChange = (_event: any, value: any) => {
    if (value === page) return;

    setPage(value);

    queryClient.refetchQueries({ queryKey: ['quotations'], type: 'active' });
    queryClient.invalidateQueries({ queryKey: ['quotations'] });
  };

  useEffect(() => {
    if (data?.total) {
      const calculatedTotalPages = Math.ceil(data.total / limit);
      setTotalPages(calculatedTotalPages);
    }
  }, [data, limit]);

  return (
    <DefaultLayout>
      <Breadcrumb primary={false} pageName="Quotation Search Results" />
      {showModal && (
        <DeleteModal handleClick={handleDelete} title="Delete Quotation" handleShow={() => setShowModal(!showModal)} />
      )}
      <TableContainer>
        <thead>
          <tr className="bg-gray-2 text-left">
            <TableHeader> No.</TableHeader>
            <TableHeader> Customer Name</TableHeader>
            <TableHeader> Status</TableHeader>
            <TableHeader> Building Type</TableHeader>
            <TableHeader> Building Length</TableHeader>
            <TableHeader width="150">Building Width</TableHeader>
            <TableHeader> Building Height</TableHeader>
            <TableHeader> Roof Shape</TableHeader>
            <TableHeader> Total Amount (£)</TableHeader>
            <TableHeader width="0">Actions</TableHeader>
          </tr>
        </thead>

        <tbody className=" overflow-hidden">
          {isLoading && <TableLoader />}
          {isError && <TableError />}
          {data?.data === null && <TableNoData />}

          {data?.data?.map((quotation: Quotation) => (
            <tr key={quotation.number}>
              <TableData> {quotation.generated_quotation_number} </TableData>
              <TableData> {quotation.customer} </TableData>
              <TableData>
                <span
                  className={`bg-opacity-10 py-1 text-sm font-medium uppercase ${
                    quotation.status === 'DRAFT'
                      ? 'text-success'
                      : quotation.status === 'CLOSED'
                        ? 'text-danger'
                        : 'text-warning'
                  }`}>
                  {quotation.status}
                </span>
              </TableData>
              <TableData> {quotation.building_type} </TableData>
              <TableData>{quotation.no_of_bays * quotation.bay_size} m </TableData>
              <TableData>
                {quotation.building_width} {quotation.building_width_units}
              </TableData>
              <TableData>
                {quotation.building_height} {quotation.building_height_units}
              </TableData>
              <TableData> {quotation.roof_shape} </TableData>
              <TableData> {quotation.quotation_total.toLocaleString() || 0} </TableData>

              <TableData>
                <Actions
                  onTrashClick={() => {
                    setShowModal(!showModal);
                    setSelected(quotation.number);
                  }}
                  detailsUrl={`/dashboard/quotations/${quotation.number}`}
                />
              </TableData>
            </tr>
          ))}
        </tbody>
      </TableContainer>
      <div className=" mb-15 mt-4 flex items-center justify-center ">
        <Pagination count={totalPages} page={page} onChange={handleChange} />
      </div>{' '}
    </DefaultLayout>
  );
};

export default QuotationSearchResults;
