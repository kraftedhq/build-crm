import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Link, useNavigate } from 'react-router-dom';

interface BreadcrumbProps {
  pageName: string;
  primary: boolean;
}

const Breadcrumb = ({ pageName, primary }: BreadcrumbProps) => {
  const navigate = useNavigate();

  const goBack = () => {
    navigate(-1);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className=" flex flex-row items-center">
        <button onClick={goBack} className=" mr-4 cursor-pointer rounded-full bg-white p-3  hover:bg-gray-200">
          <ArrowLeftIcon className=" h-4" />
        </button>
        <h2 className="text-base font-bold capitalize text-black">{pageName}</h2>
      </div>

      {primary && (
        <Link
          to="create-new"
          className="inline-flex items-center justify-center rounded bg-primary px-5 py-2.5 text-center font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
          Create New
        </Link>
      )}
    </div>
  );
};

export default Breadcrumb;
