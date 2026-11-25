import Pagination from '@mui/material/Pagination';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import Actions from '../../components/QuotationActions';
import { StatusContainer, StatusValue } from '../../components/StatusContainer';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { Quotation, quotationFilterStatuses } from '../../types';
import { formatNumbers } from '../../utils';

const quotationHeaders = [
  { label: 'No.' },
  { label: 'Created At' },
  { label: 'Updated At' },
  { label: 'Customer Name' },
  { label: 'Status' },
  { label: 'Building Type' },
  { label: 'Building Length' },
  { label: 'Building Width', width: '150' },
  { label: 'Building Height' },
  { label: 'Roof Shape' },
  { label: 'Total Amount (£)' },
  { label: 'Actions', width: '0' }
];

const Quotations = () => {
  const [status, setStatus] = useState('');
  const [text, setText] = useState('All');
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const limit = 20;
  const queryClient = useQueryClient();

  const { data, isError, isLoading } = useGetRequest(
    `quotations?page=${page}&limit=${limit}&status=${status}`,
    `quotations`,
    { page }
  );

  const toggleDropdown = () => {
    setIsDropdownVisible(!isDropdownVisible);
  };

  const filterQuotations = async (status: string) => {
    setStatus(status);
    toggleDropdown();
    await queryClient.refetchQueries({ queryKey: ['quotations'], type: 'active' });

    queryClient.invalidateQueries({ queryKey: ['quotations'] });
  };

  const deleteQuotation = useDeleteRequest('quotations', `quotations/${selected}`);

  const handleDelete = async () => {
    try {
      await deleteQuotation.mutateAsync();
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
      {showModal && (
        <DeleteModal handleClick={handleDelete} title="Delete Quotation" handleShow={() => setShowModal(!showModal)} />
      )}
      <StatusContainer
        title="Quotations"
        statusText={text}
        placeholder="QTN-2024000"
        queryKey="quotations-search"
        link="/quotations"
        isDropdownVisible={isDropdownVisible}
        toggleDropdown={toggleDropdown}>
        {quotationFilterStatuses.map((status) => (
          <StatusValue
            key={status.value}
            onClick={() => {
              filterQuotations(status.value);
              setText(status.label);
            }}>
            {status.label}
          </StatusValue>
        ))}
      </StatusContainer>
      <TableContainer>
        <thead>
          <tr className="  bg-gray-2 text-left">
            {quotationHeaders.map((header) => (
              <TableHeader key={header.label} width={header.width}>
                {header.label}
              </TableHeader>
            ))}
          </tr>
        </thead>
        <tbody className="overflow-visible">
          {isLoading && <TableLoader />}
          {isError && <TableError />}
          {data?.data === null && <TableNoData />}

          {data?.data?.map((quotation: Quotation) => (
            <tr key={quotation.number}>
              <TableData> {quotation.generated_quotation_number} </TableData>
              <TableData> {quotation.created_at.substring(0, 10)} </TableData>
              <TableData> {quotation.updated_at.substring(0, 10)} </TableData>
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
              <TableData>{formatNumbers(quotation.no_of_bays * quotation.bay_size) + ' m'} </TableData>
              <TableData>
                {quotation.building_width} {quotation.building_width_units}
              </TableData>
              <TableData>
                {quotation.building_height} {quotation.building_height_units}
              </TableData>
              <TableData> {quotation.roof_shape} </TableData>
              <TableData> {quotation.quotation_total.toLocaleString() || 0} </TableData>

              <TableData className="overflow-visible">
                <Actions
                  onTrashClick={() => {
                    setShowModal(!showModal);
                    setSelected(quotation.number);
                  }}
                  detailsUrl={`${quotation.number}`}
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

export default Quotations;
