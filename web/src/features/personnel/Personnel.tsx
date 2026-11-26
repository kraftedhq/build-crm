import { useState } from 'react';
import { FeaturePageHeader } from '../../components/FeaturePageHeader';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

import EntityActions from '../../components/Actions';

const Personnel: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const { data, isLoading, isError } = useGetRequest('personnel', 'personnel');
  const deletePersonnel = useDeleteRequest('personnel', `personnel/${selected}`);

  const handleDelete = async () => {
    try {
      await deletePersonnel.mutateAsync();
      setShowModal(false);
      notifySuccess('Personnel deleted');
    } catch {
      notifyError('Personnel could not be deleted');
      setShowModal(false);
    }
  };

  return (
    <DefaultLayout>
      {showModal && (
        <DeleteModal handleClick={handleDelete} title="Delete Personnel" handleShow={() => setShowModal(false)} />
      )}
      <FeaturePageHeader title="Personnel" createTo="/dashboard/personnel/create-new" createLabel="Add Personnel" />
      <TableContainer>
        <thead>
          <tr className="bg-gray-2 text-left">
            <TableHeader>Name</TableHeader>
            <TableHeader>Job Title</TableHeader>
            <TableHeader>Department</TableHeader>
            <TableHeader>Phone</TableHeader>
            <TableHeader>Email</TableHeader>
            <TableHeader>Status</TableHeader>
            <TableHeader width="0">Actions</TableHeader>
          </tr>
        </thead>
        <tbody>
          {isLoading && <TableLoader />}
          {isError && <TableError />}
          {!isLoading &&
            !isError &&
            data?.data?.map((person: any) => (
              <tr key={person.number}>
                <TableData>{person.name}</TableData>
                <TableData>{person.job_title || '-'}</TableData>
                <TableData>{person.department || '-'}</TableData>
                <TableData>{person.phone || '-'}</TableData>
                <TableData>{person.email || '-'}</TableData>
                <TableData>
                  {person.status === 'ACTIVE' ? 'Active' : person.status === 'INACTIVE' ? 'Inactive' : person.status}
                </TableData>
                <TableData>
                  <EntityActions
                    editUrl={`/dashboard/personnel/edit/${person.number}`}
                    onTrashClick={() => {
                      setSelected(person.number);
                      setShowModal(true);
                    }}
                  />
                </TableData>
              </tr>
            ))}
          {!isLoading && !isError && (!Array.isArray(data?.data) || data.data.length === 0) && (
            <TableNoData
              colSpan={7}
              title="No personnel found"
              description="Add personnel to assign them to work activities."
            />
          )}
        </tbody>
      </TableContainer>
    </DefaultLayout>
  );
};

export default Personnel;
