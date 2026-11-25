import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

import CardDataStats from '../../components/CardDataStats';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const InventoryReports: React.FC = () => {
  const navigate = useNavigate();
  const reports = useGetRequest('inventory/reports', 'inventory-reports');

  return (
    <DefaultLayout>
      <div className="mb-6 flex items-center">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 rounded-full bg-white p-3 hover:bg-gray-200"
          aria-label="Go back">
          <ArrowLeftIcon className="h-4" />
        </button>
        <h2 className="text-base font-bold text-black">Inventory Reports</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <CardDataStats title="Warehouses" total={reports.data?.data?.warehouses || 0} />
        <CardDataStats title="Inventory Items" total={reports.data?.data?.total_items || 0} />
        <CardDataStats title="Stock In" total={reports.data?.data?.stock_in || 0} />
        <CardDataStats title="Stock Out" total={reports.data?.data?.stock_out || 0} />
        <CardDataStats title="Low Stock Items" total={reports.data?.data?.low_stock_items || 0} />
      </div>
    </DefaultLayout>
  );
};

export default InventoryReports;
