import CardDataStats from '../components/CardDataStats';
import useGetRequest from '../hooks/useGetRequest';
import DefaultLayout from '../layout/DefaultLayout';

const Overview: React.FC = () => {
  const { data: metrics } = useGetRequest('metrics', 'dashboard_metrics');

  return (
    <DefaultLayout>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-black">Dashboard Snapshots</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6 xl:grid-cols-4 2xl:gap-7.5">
        <CardDataStats title="Draft Quotations" total={metrics?.data?.draft_quotations || 0} />
        <CardDataStats title="Quotations Pending Review" total={metrics?.data?.pending_review_quotations || 0} />
        <CardDataStats title="Deposit Required Quotations" total={metrics?.data?.deposit_required_quotations || 0} />
        <CardDataStats title="Quotations Pending Approval" total={metrics?.data?.pending_approval_quotations || 0} />
        <CardDataStats title="Warehouses" total={metrics?.data?.warehouses || 0} />
        <CardDataStats title="Inventory Items" total={metrics?.data?.inventory_items || 0} />
        <CardDataStats title="Stock In" total={metrics?.data?.stock_in || 0} />
        <CardDataStats title="Stock Out" total={metrics?.data?.stock_out || 0} />
        <CardDataStats title="Low Stock Items" total={metrics?.data?.low_stock_items || 0} />
        <CardDataStats title="Personnel" total={metrics?.data?.personnel || 0} />
        <CardDataStats title="Active Personnel" total={metrics?.data?.active_personnel || 0} />
        <CardDataStats title="Work Activities" total={metrics?.data?.work_activities || 0} />
        <CardDataStats title="Planned Activities" total={metrics?.data?.planned_activities || 0} />
        <CardDataStats title="In-Progress Activities" total={metrics?.data?.in_progress_activities || 0} />
      </div>
    </DefaultLayout>
  );
};

export default Overview;
