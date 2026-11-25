import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import EntityActions from '../../components/Actions';
import Breadcrumb from '../../components/Breadcrumb';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { User } from '../../types';

const Users = () => {
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');

  const { data, isError, isLoading } = useGetRequest(`users`, `users`);

  const queryClient = useQueryClient();

  const deleteUser = useDeleteRequest('users', `users/${selected}`);

  const handleDelete = async () => {
    try {
      await deleteUser.mutateAsync();
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setShowModal(false);
      notifySuccess('User deleted');
    } catch (err) {
      notifyError('User not deleted');
      setShowModal(false);
    }
  };

  return (
    <DefaultLayout>
      {showModal && (
        <DeleteModal handleClick={handleDelete} title="Delete CRM User" handleShow={() => setShowModal(!showModal)} />
      )}
      <Breadcrumb pageName="CRM Users" primary={false} />

      <TableContainer>
        <thead className=" font-bold">
          <tr className="bg-gray-2 text-left">
            <TableHeader>Name</TableHeader>
            <TableHeader>Status</TableHeader>
            <TableHeader width="150">Email</TableHeader>
            <TableHeader width="120">Phone</TableHeader>
            <TableHeader width=" 120">Role</TableHeader>
            <TableHeader width="0">Actions</TableHeader>
          </tr>
        </thead>

        <tbody>
          {isLoading && <TableLoader />}
          {isError && <TableError />}
          {data?.data === null && <TableNoData />}

          {data?.data?.map((user: User) => (
            <tr key={user.number}>
              <TableData>{user.name}</TableData>
              <TableData>
                <span className={`${user.status === 'ACTIVE' ? 'text-success' : 'text-danger'}`}>{user.status}</span>
              </TableData>
              <TableData>{user.email}</TableData>
              <TableData>{user.phone}</TableData>
              <TableData>
                <span className=" text-warning">{user.role}</span>
              </TableData>

              <TableData>
                <EntityActions
                  onTrashClick={() => {
                    setShowModal(!showModal);
                    setSelected(user.number);
                  }}
                  editUrl={`edit/${user.number}`}
                  detailsUrl={`${user.number}`}
                />
              </TableData>
            </tr>
          ))}
        </tbody>
      </TableContainer>
    </DefaultLayout>
  );
};

export default Users;
