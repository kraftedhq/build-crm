import { useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import { Entry } from '../../components/Entry';
import { Loader } from '../../components/Loaders/TableLoader';
import { TableData } from '../../components/Tables';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const MaterialPriceDetails = () => {
  const { number } = useParams();

  const { data, isLoading, isError } = useGetRequest(`material-prices/${number}`, `material-price-${number}`);

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Material Details" primary={false} />

      <div className="max-w-full overflow-x-auto">
        {isLoading && <Loader />}
        {isError && <p>An error ocurred</p>}
        {data?.data === null && (
          <tr>
            <TableData>No data</TableData>
          </tr>
        )}

        <div className=" mx-auto px-4 text-black sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
            <Entry title="Name" value={data?.data?.name || 'N/A'} />
            <Entry title="Unit Cost" value={'£' + ' ' + data?.data?.unit_cost.toLocaleString() || 'N/A'} />
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default MaterialPriceDetails;
