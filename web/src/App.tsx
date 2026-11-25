import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';

import { Loader } from './components/Loaders/TableLoader';
import PageTitle from './components/PageTitle';
import { ProtectedRoute } from './components/ProtectedRoute';
import { FallbackProvider } from './composables/FallbackProvider';
import Overview from './features';
import AddCustomer from './features/customers/AddCustomer';
import CustomerDetails from './features/customers/CustomerDetails';
import Customers from './features/customers/Customers';
import CustomerSearchResults from './features/customers/CustomerSearchResults';
import EditCustomer from './features/customers/EditCustomer';
import AddInventoryItem from './features/inventory/AddInventoryItem';
import AddProjectAllocation from './features/inventory/AddProjectAllocation';
import AddStockMovement from './features/inventory/AddStockMovement';
import AddWarehouse from './features/inventory/AddWarehouse';
import ProjectAllocation from './features/inventory/ProjectAllocation';
import StockMovement from './features/inventory/StockMovement';
import WarehouseInventory from './features/inventory/WarehouseInventory';
import Warehouses from './features/inventory/Warehouses';
import AddMaterialPrice from './features/materialPrices/AddMaterialPrice';
import EditMaterialPrice from './features/materialPrices/EditMaterialPrice';
import MaterialPriceDetails from './features/materialPrices/MaterialPriceDetails';
import MaterialPrices from './features/materialPrices/MaterialPrices';
import MaterialSearchResults from './features/materialPrices/MaterialSearchResults';
import AddPersonnel from './features/personnel/AddPersonnel';
import Personnel from './features/personnel/Personnel';
import EditBuildingMaterialDetails from './features/quotations/EditBuildingMaterialDetails';
import EditQuotation from './features/quotations/EditQuotation';
import QuotationTemplate from './features/quotations/QuotationDetails';
import QuotationPreview from './features/quotations/QuotationPreview';
import Quotations from './features/quotations/Quotations';
import QuotationSearchResults from './features/quotations/QuotationSearchResults';
import Settings from './features/Settings';
import EditProfile from './features/userManagement/EditProfile';
import EditUser from './features/userManagement/EditUser';
import InviteUser from './features/userManagement/InviteUser';
import UserDetails from './features/userManagement/UserDetails';
import Users from './features/userManagement/Users';
import WorkActivities from './features/workActivities';
import AddWorkActivity from './features/workActivities/AddWorkActivity';
import ResetPassword from './pages/Authentication/ResetPassword';
import SetPassword from './pages/Authentication/SetPassword';
import SignIn from './pages/Authentication/SignIn';
import NotFound from './pages/NotFound';
import PageNotFound from './pages/PageNotFound';
import Quotation from './pages/quotation-form';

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
        {/* Auth */}
        <Route
          path="/"
          element={
            <>
              <PageTitle title="Signin | RB Buildings " />
              <SignIn />
            </>
          }
        />

        <Route
          path="/*"
          element={
            <>
              <PageTitle title="Page Not Found | RB Buildings " />
              <PageNotFound />
            </>
          }
        />
        <Route
          path="/reset-password"
          element={
            <>
              <PageTitle title="Reset Password | RB Buildings" />
              <ResetPassword />
            </>
          }
        />

        <Route
          path="/set-password/:token"
          element={
            <>
              <PageTitle title="Set Password | RB Buildings" />
              <SetPassword />
            </>
          }
        />

        <Route
          path="/dashboard/settings/edit-profile"
          element={
            <>
              <PageTitle title="Edit Profile | RB Buildings" />
              <EditProfile />
            </>
          }
        />

        <Route
          path="/quotations"
          element={
            <>
              <PageTitle title="Quotations | RB Buildings " />
              <Quotation />
            </>
          }
        />

        <Route
          path="dashboard/quotations/edit/:number"
          element={
            <>
              <PageTitle title="Edit Building Material Details | RB Buildings " />
              <EditBuildingMaterialDetails />
            </>
          }
        />
        <Route
          path="dashboard/quotations/preview/:number"
          element={
            <>
              <PageTitle title="Quotation Preview | RB Buildings " />
              <QuotationPreview />
            </>
          }
        />

        <Route
          path="dashboard/quotation-form/edit/:number"
          element={
            <>
              <PageTitle title="Edit Quotation Form | RB Buildings " />
              <EditQuotation />
            </>
          }
        />

        <Route element={<ProtectedRoute />}>
          <Route
            path="/dashboard/*"
            element={
              <>
                <PageTitle title="Page Not Found | RB Buildings " />
                <NotFound />
              </>
            }
          />
          {/* Dashboard base route */}
          <Route
            path="/dashboard"
            element={
              <>
                <PageTitle title="Overview | RB Buildings " />
                <Overview />
              </>
            }
          />
          <Route
            path="dashboard/customers"
            element={
              <>
                <PageTitle title="Customers | RB Buildings " />
                <Customers />
              </>
            }
          />
          <Route
            path="dashboard/customers/:number"
            element={
              <>
                <PageTitle title="Customers | RB Buildings " />
                <CustomerDetails />
              </>
            }
          />
          <Route
            path="dashboard/customers/create-new"
            element={
              <>
                <PageTitle title="Customers | RB Buildings " />
                <AddCustomer />
              </>
            }
          />
          <Route
            path="dashboard/customers/q"
            element={
              <>
                <PageTitle title="Customer Search Results | RB Buildings " />
                <CustomerSearchResults />
              </>
            }
          />
          <Route
            path="dashboard/customers/edit/:number"
            element={
              <>
                <PageTitle title="Edit Customer | RB Buildings " />
                <EditCustomer />
              </>
            }
          />
          <Route
            path="dashboard/material-prices"
            element={
              <>
                <PageTitle title="Materials | RB Buildings " />
                <MaterialPrices />
              </>
            }
          />
          <Route
            path="dashboard/material-prices/edit/:number"
            element={
              <>
                <PageTitle title="Edit Material | RB Buildings " />
                <EditMaterialPrice />
              </>
            }
          />
          <Route
            path="dashboard/material-prices/:number"
            element={
              <>
                <PageTitle title="CRM | RB Buildings " />
                <MaterialPriceDetails />
              </>
            }
          />
          <Route
            path="dashboard/material-prices/create-new"
            element={
              <>
                <PageTitle title="Add Material | RB Buildings " />
                <AddMaterialPrice />
              </>
            }
          />
          <Route
            path="dashboard/material-prices/q"
            element={
              <>
                <PageTitle title="Material Search Results | RB Buildings " />
                <MaterialSearchResults />
              </>
            }
          />
          <Route
            path="dashboard/quotations"
            element={
              <>
                <PageTitle title="Quotations | RB Buildings " />
                <Quotations />
              </>
            }
          />
          <Route
            path="dashboard/quotations/:number"
            element={
              <>
                <PageTitle title="Quotations Details | RB Buildings " />
                <QuotationTemplate />
              </>
            }
          />
          <Route
            path="dashboard/quotations/q"
            element={
              <>
                <PageTitle title="Quotation Search Results | RB Buildings " />
                <QuotationSearchResults />
              </>
            }
          />
          <Route
            path="dashboard/settings/invite-user"
            element={
              <>
                <PageTitle title="Invite User | RB Buildings " />
                <InviteUser />
              </>
            }
          />
          <Route
            path="dashboard/settings/users"
            element={
              <>
                <PageTitle title="User Management | RB Buildings " />
                <Users />
              </>
            }
          />
          path="dashboard/customers/edit/:number"
          <Route
            path="dashboard/settings/users/edit/:number"
            element={
              <>
                <PageTitle title="Edit User | RB Buildings " />
                <EditUser />
              </>
            }
          />
          <Route
            path="dashboard/settings/users/:number"
            element={
              <>
                <PageTitle title="User Details | RB Buildings " />
                <UserDetails />
              </>
            }
          />
          <Route
            path="dashboard/account-settings"
            element={
              <>
                <PageTitle title="Account Settings | RB Buildings" />
                <Settings />
              </>
            }
          />
          <Route
            path="dashboard/inventory/warehouse"
            element={
              <>
                <PageTitle title="Warehouse Inventory | RB Buildings" />
                <WarehouseInventory />
              </>
            }
          />
          <Route
            path="dashboard/inventory/stock-movement"
            element={
              <>
                <PageTitle title="Stock In / Out | RB Buildings" />
                <StockMovement />
              </>
            }
          />
          <Route
            path="dashboard/inventory/project-allocation"
            element={
              <>
                <PageTitle title="Project Allocation | RB Buildings" />
                <ProjectAllocation />
              </>
            }
          />
          <Route
            path="dashboard/inventory/add-warehouse"
            element={
              <>
                <PageTitle title="Add Warehouse | RB Buildings" />
                <AddWarehouse />
              </>
            }
          />
          <Route
            path="dashboard/inventory/add-inventory-item"
            element={
              <>
                <PageTitle title="Add Inventory Item | RB Buildings" />
                <AddInventoryItem />
              </>
            }
          />
          <Route
            path="dashboard/inventory/warehouse/add-warehouse"
            element={
              <>
                <PageTitle title="Create Warehouse | RB Buildings" />
                <AddWarehouse />
              </>
            }
          />
          <Route
            path="dashboard/inventory/warehouse/create-new"
            element={
              <>
                <PageTitle title="Create Inventory Item | RB Buildings" />
                <AddInventoryItem />
              </>
            }
          />
          <Route
            path="dashboard/inventory/stock-movement/create-new"
            element={
              <>
                <PageTitle title="Record Stock Movement | RB Buildings" />
                <AddStockMovement />
              </>
            }
          />
          <Route
            path="dashboard/inventory/project-allocation/create-new"
            element={
              <>
                <PageTitle title="Allocate Project Materials | RB Buildings" />
                <AddProjectAllocation />
              </>
            }
          />
          <Route
            path="dashboard/inventory/warehouses"
            element={
              <>
                <PageTitle title="Warehouses | RB Buildings" />
                <Warehouses />
              </>
            }
          />
          <Route
            path="dashboard/inventory/warehouses/create-new"
            element={
              <>
                <PageTitle title="Create Warehouse | RB Buildings" />
                <AddWarehouse />
              </>
            }
          />
          <Route
            path="dashboard/work-activities"
            element={
              <>
                <PageTitle title="Work Activities | RB Buildings" />
                <WorkActivities />
              </>
            }
          />
          <Route
            path="dashboard/work-activities/create-new"
            element={
              <>
                <PageTitle title="Create Work Activity | RB Buildings" />
                <AddWorkActivity />
              </>
            }
          />
          <Route
            path="dashboard/personnel"
            element={
              <>
                <PageTitle title="Personnel | RB Buildings" />
                <Personnel />
              </>
            }
          />
          <Route
            path="dashboard/personnel/create-new"
            element={
              <>
                <PageTitle title="Add Personnel | RB Buildings" />
                <AddPersonnel />
              </>
            }
          />
        </Route>
      </Routes>
    </FallbackProvider>
  );
}

export default App;
