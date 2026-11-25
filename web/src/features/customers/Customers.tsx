import Pagination from '@mui/material/Pagination';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import EntityActions from '../../components/Actions';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { StatusContainer, StatusValue } from '../../components/StatusContainer';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { Customer, customerStatuses } from '../../types';

const Customers = () => {
  const [status, setStatus] = useState('');
  const [text, setText] = useState('All');
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const limit = 20;
  const { data, isError, isLoading } = useGetRequest(
    `customers?page=${page}&limit=${limit}&status=${status}`,
    `customers`,
    { page }
  );

  const queryClient = useQueryClient();

  const toggleDropdown = () => {
    setIsDropdownVisible(!isDropdownVisible);
  };

  const filterCustomers = async (status: string) => {
    setStatus(status);
    toggleDropdown();
    await queryClient.refetchQueries({ queryKey: ['customers'], type: 'active' });
    queryClient.invalidateQueries({ queryKey: ['customers'] });
  };

  const deleteCustomer = useDeleteRequest('customers', `customers/${selected}`);

  const handleDelete = async () => {
    try {
      await deleteCustomer.mutateAsync();
      setShowModal(false);
      notifySuccess('Customer deleted');
    } catch (err) {
      notifyError('Customer not deleted');
      setShowModal(false);
    }
  };

  const handleChange = (_event: any, value: any) => {
    if (value === page) return;

    setPage(value);

    queryClient.refetchQueries({ queryKey: ['customers'], type: 'active' });
    queryClient.invalidateQueries({ queryKey: ['customers'] });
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
        <DeleteModal handleClick={handleDelete} title="Delete Customer" handleShow={() => setShowModal(!showModal)} />
      )}

      <StatusContainer
        title="Customers"
        queryKey="customers-search"
        placeholder="John Doe"
        statusText={text}
        isDropdownVisible={isDropdownVisible}
        toggleDropdown={toggleDropdown}>
        {customerStatuses.map((status) => (
          <StatusValue
            key={status.value}
            onClick={() => {
              filterCustomers(status.value);
              setText(status.label);
            }}>
            {status.label}
          </StatusValue>
        ))}
      </StatusContainer>

      <TableContainer>
        <thead className=" font-bold">
          <tr className="bg-gray-2 text-left">
            <TableHeader> No.</TableHeader>
            <TableHeader>Name</TableHeader>
            <TableHeader>Status</TableHeader>
            <TableHeader width="150">Postal Code</TableHeader>
            <TableHeader width="120">City</TableHeader>
            <TableHeader width="120">Phone</TableHeader>
            <TableHeader width=" 120">Email</TableHeader>
            <TableHeader width="0">Actions</TableHeader>
          </tr>
        </thead>

        <tbody>
          {isLoading && <TableLoader />}
          {isError && <TableError />}
          {data?.data === null && <TableNoData />}

          {data?.data?.map((customer: Customer) => (
            <tr key={customer.number}>
              <TableData>{customer.generated_customer_number || 'N/A'}</TableData>
              <TableData>{customer.name}</TableData>
              <TableData>
                <span className={`${customer.status === 'ACTIVE' ? 'text-success' : 'text-danger'}`}>
                  {customer.status}
                </span>
              </TableData>
              <TableData>{customer.postal_code}</TableData>
              <TableData>{customer.city}</TableData>
              <TableData>{customer.phone_number}</TableData>
              <TableData>{customer.email_address}</TableData>

              <TableData>
                <EntityActions
                  onTrashClick={() => {
                    setShowModal(!showModal);
                    setSelected(customer.number);
                  }}
                  editUrl={`edit/${customer.number}`}
                  detailsUrl={`${customer.number}`}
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

export default Customers;
