import { ArrowDownOnSquareIcon, EyeIcon, TrashIcon } from '@heroicons/react/24/outline';
import Breadcrumb from '../../components/Breadcrumb';
import DefaultLayout from '../../layout/DefaultLayout';

const data = [
  {
    stage: 'InProgress',
    customer: 'John Doe',
    address: '54 Kings Drive, Egremont, CA22 2LA, United Kingdom',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    type: 'Commercial',
    cost: 5945
  }
];

const WorkActivities = () => {
  return (
    <DefaultLayout>
      <Breadcrumb pageName="Work Activities" primary />

      <div className="rounded-sm border border-stroke bg-white px-5 pb-2.5 pt-6 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
        <div className="max-w-full overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="bg-gray-2 text-left dark:bg-meta-4">
                <th className="min-w-[220px] px-4 py-4 font-medium text-black dark:text-white">Stage</th>
                <th className="min-w-[220px] px-4 py-4 font-medium text-black dark:text-white">Customer</th>
                <th className="min-w-[150px] px-4 py-4 font-medium text-black dark:text-white">Address</th>
                <th className="min-w-[120px] px-4 py-4 font-medium text-black dark:text-white">Description</th>
                <th className="min-w-[120px] px-4 py-4 font-medium text-black dark:text-white">Type</th>
                <th className="min-w-[120px] px-4 py-4 font-medium text-black dark:text-white">Cost</th>
                <th className="px-4 py-4 font-medium text-black dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.map((activity, key) => (
                <tr key={key}>
                  <td className="border-b border-[#eee] px-4 py-5 dark:border-strokedark">
                    <p
                      className={`${
                        activity.stage === 'Done'
                          ? 'bg-success text-success'
                          : activity.stage === 'InProgress'
                            ? 'bg-danger text-danger'
                            : 'bg-warning text-warning'
                      }`}>
                      {activity.stage}
                    </p>
                  </td>
                  <td className="border-b border-[#eee] px-4 py-5 dark:border-strokedark">
                    <p className="text-black dark:text-white">{activity.customer}</p>
                  </td>
                  <td className="border-b border-[#eee] px-4 py-5 dark:border-strokedark">
                    <p className="text-black dark:text-white">{activity.address}</p>
                  </td>
                  <td className="border-b border-[#eee] px-4 py-5 dark:border-strokedark">
                    <p className="text-black dark:text-white">{activity.description}</p>
                  </td>
                  <td className="border-b border-[#eee] px-4 py-5 dark:border-strokedark">
                    <p className="text-black dark:text-white">{activity.type}</p>
                  </td>
                  <td className="border-b border-[#eee] px-4 py-5 dark:border-strokedark">
                    <p className="text-black dark:text-white">£ {activity.cost.toLocaleString()}</p>
                  </td>
                  <td className="border-b border-[#eee] px-4 py-5 dark:border-strokedark">
                    <div className="flex items-center space-x-3.5">
                      <button className="hover:text-primary">
                        <EyeIcon className=" h-4" />
                      </button>
                      <button className="hover:text-primary">
                        <TrashIcon className=" h-4" />
                      </button>
                      <button className="hover:text-primary">
                        <ArrowDownOnSquareIcon className="h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default WorkActivities;
