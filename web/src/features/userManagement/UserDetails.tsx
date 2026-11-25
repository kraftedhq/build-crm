import { useParams } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb';
import { Entry } from '../../components/Entry';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';

const UserDetails = () => {
  const { number } = useParams();
  const { data } = useGetRequest(`users/${number}`, `users-${number}`);

  return (
    <DefaultLayout>
      <Breadcrumb pageName={data?.data?.name} primary={false} />

      <div className="grid grid-cols-1 text-black sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
        <Entry title="Name" value={data?.data?.name} />
        <Entry title="Email" value={data?.data?.email} />
        <Entry title="Role" value={data?.data?.role} />
        <Entry title="Status" value={data?.data?.status} />
        <Entry title="Telephone Number" value={data?.data?.phone} />
      </div>
    </DefaultLayout>
  );
};

export default UserDetails;
