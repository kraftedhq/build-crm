import { useState } from 'react';

import EntityActions from '../../components/Actions';
import { FeaturePageHeader } from '../../components/FeaturePageHeader';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { DeleteModal } from '../../components/Modals/DeleteModal';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import { notifyError, notifySuccess } from '../../components/toasts';
import useDeleteRequest from '../../hooks/useDeleteRequest';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { workActivityStageLabels } from '../../shared/stages';

const WorkActivities = () => {
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState('');
  const { data, isLoading, isError } = useGetRequest('work-activities', 'work-activities');
  const deleteActivity = useDeleteRequest('work-activities', `work-activities/${selected}`);

  const handleDelete = async () => {
    try {
      await deleteActivity.mutateAsync();
      setShowModal(false);
      notifySuccess('Work activity deleted');
    } catch {
      notifyError('Work activity could not be deleted');
      setShowModal(false);
    }
  };

  return (
    <DefaultLayout>
      {showModal && (
        <DeleteModal handleClick={handleDelete} title="Delete Work Activity" handleShow={() => setShowModal(false)} />
      )}
      <FeaturePageHeader
        title="Work Activities"
        createTo="/dashboard/work-activities/create-new"
        createLabel="Create New"
      />

      <TableContainer>
        <thead>
          <tr className="bg-gray-2 text-left">
            <TableHeader>Activity</TableHeader>
            <TableHeader>Start Date</TableHeader>
            <TableHeader>Estimated Completion</TableHeader>
            <TableHeader>Stage</TableHeader>
            <TableHeader>Assigned Person</TableHeader>
            <TableHeader>People Involved</TableHeader>
            <TableHeader>Tools Needed</TableHeader>
            <TableHeader>In Charge</TableHeader>
            <TableHeader>Estimate</TableHeader>
            <TableHeader>Notes</TableHeader>
            <TableHeader width="0">Actions</TableHeader>
          </tr>
        </thead>
        <tbody>
          {isLoading && <TableLoader />}
          {isError && <TableError />}
          {!isLoading &&
            !isError &&
            data?.data?.map((activity: any) => (
              <tr key={activity.number}>
                <TableData>{activity.title}</TableData>
                <TableData>{activity.start_date?.substring(0, 10) || '-'}</TableData>
                <TableData>{activity.estimated_completion_date?.substring(0, 10) || '-'}</TableData>
                <TableData>{workActivityStageLabels[activity.stage] || activity.stage}</TableData>
                <TableData>{activity.assigned_person_name || activity.assigned_person}</TableData>
                <TableData>{activity.people_involved || '-'}</TableData>
                <TableData>{activity.tools_needed || '-'}</TableData>
                <TableData>{activity.in_charge_name || activity.in_charge}</TableData>
                <TableData>£ {Number(activity.estimate || 0).toLocaleString()}</TableData>
                <TableData>{activity.notes || '-'}</TableData>
                <TableData>
                  <EntityActions
                    editUrl={`/dashboard/work-activities/edit/${activity.number}`}
                    onTrashClick={() => {
                      setSelected(activity.number);
                      setShowModal(true);
                    }}
                  />
                </TableData>
              </tr>
            ))}
          {!isLoading && !isError && (!Array.isArray(data?.data) || data.data.length === 0) && (
            <TableNoData
              colSpan={11}
              title="No work activities"
              description="Create an activity to assign people, tools and estimates."
            />
          )}
        </tbody>
      </TableContainer>
    </DefaultLayout>
  );
};

export default WorkActivities;
