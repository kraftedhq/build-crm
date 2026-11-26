import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';

import { Loader } from './components/Loaders/TableLoader';
import PageTitle from './components/PageTitle';
import { ProtectedRoute } from './components/ProtectedRoute';
import { FallbackProvider } from './composables/FallbackProvider';
import { protectedRoutes, publicRoutes } from './routes';

function App() {
  const [loading, setLoading] = useState(true);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    setTimeout(() => setLoading(false), 50);
  }, []);

  return loading ? (
    <Loader />
  ) : (
    <FallbackProvider>
      <Routes>
        {publicRoutes.map(({ path, title, component: Component }) => (
          <Route
            key={path}
            path={path}
            element={
              <>
                <PageTitle title={title} />
                <Component />
              </>
            }
          />
        ))}

        <Route element={<ProtectedRoute />}>
          {protectedRoutes.map(({ path, title, component: Component }) => (
            <Route
              key={path}
              path={path}
              element={
                <>
                  <PageTitle title={title} />
                  <Component />
                </>
              }
            />
          ))}
        </Route>
      </Routes>
    </FallbackProvider>
  );
}

export default App;
