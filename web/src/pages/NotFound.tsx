import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb';
import DefaultLayout from '../layout/DefaultLayout';

const NotFound = () => {
  const navigate = useNavigate();

  const goBack = () => {
    navigate(-1);
  };

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Page Not Found" primary={false} />
      <div className="bg-background flex max-h-[100vh] flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-foreground mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Oops, page not found!</h1>
          <p className="text-muted-foreground mt-4">The page you're looking for doesn't exist.</p>
          <div className="mt-6">
            <button
              onClick={goBack}
              className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">
              Back
            </button>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default NotFound;
