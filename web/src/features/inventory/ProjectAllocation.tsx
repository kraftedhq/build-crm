import { FeaturePageHeader } from '../../components/FeaturePageHeader';

import { TableLoader } from '../../components/Loaders/TableLoader';
import { TableData, TableError, TableHeader, TableNoData } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const ProjectAllocation: React.FC = () => {
  const {
    data: allocationData,
    isLoading: allocationsLoading,
    isError: allocationsError
  } = useGetRequest('inventory/allocations', 'material-allocations');

  return (
    <DefaultLayout>
      <FeaturePageHeader
        title="Project-based Material Allocation"
        createTo="/dashboard/inventory/project-allocation/create-new"
        createLabel="Allocate Materials"
      />
      <TableContainer>
        <thead>
          <tr className="bg-gray-2 text-left">
            <TableHeader>Date</TableHeader>
            <TableHeader>Project</TableHeader>
            <TableHeader>Material</TableHeader>
            <TableHeader>Warehouse</TableHeader>
            <TableHeader>Quantity</TableHeader>
            <TableHeader>Status</TableHeader>
          </tr>
        </thead>
        <tbody>
          {allocationsLoading && <TableLoader />}
          {allocationsError && <TableError />}
          {!allocationsLoading &&
            !allocationsError &&
            allocationData?.data?.map((item: any) => (
              <tr key={item.number}>
                <TableData>{item.allocation_date?.substring(0, 10)}</TableData>
                <TableData>{item.project_number}</TableData>
                <TableData>{item.material_name}</TableData>
                <TableData>{item.warehouse_name}</TableData>
                <TableData>{item.quantity}</TableData>
                <TableData>{item.status}</TableData>
              </tr>
            ))}
          {!allocationsLoading && !allocationsError && allocationData?.data?.length === 0 && (
            <TableNoData
              colSpan={6}
              title="No project allocations"
              description="Allocate materials to a project to see the allocation here."
            />
          )}
        </tbody>
      </TableContainer>
    </DefaultLayout>
  );
};

export default ProjectAllocation;
