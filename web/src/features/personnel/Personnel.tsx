import { FeaturePageHeader } from '../../components/FeaturePageHeader';
import { TableLoader } from '../../components/Loaders/TableLoader';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const Personnel: React.FC = () => {
  const { data, isLoading, isError } = useGetRequest('personnel', 'personnel');

  return (
    <DefaultLayout>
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
                <TableData>{person.status}</TableData>
              </tr>
            ))}
          {!isLoading && !isError && (!Array.isArray(data?.data) || data.data.length === 0) && (
            <TableNoData
              colSpan={6}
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
