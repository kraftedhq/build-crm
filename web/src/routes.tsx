import type { ComponentType } from 'react';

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
import EditInventoryItem from './features/inventory/EditInventoryItem';
import ProjectAllocation from './features/inventory/ProjectAllocation';
import StockMovement from './features/inventory/StockMovement';
import WarehouseDetails from './features/inventory/WarehouseDetails';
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
import EditWorkActivity from './features/workActivities/EditWorkActivity';
import ResetPassword from './pages/Authentication/ResetPassword';
import SetPassword from './pages/Authentication/SetPassword';
import SignIn from './pages/Authentication/SignIn';
import NotFound from './pages/NotFound';
import PageNotFound from './pages/PageNotFound';
import Quotation from './pages/quotation-form';

export interface AppRoute {
  path: string;
  title: string;
  component: ComponentType;
}

export const publicRoutes: AppRoute[] = [
  { path: '/', title: 'Signin | Build CRM', component: SignIn },
  { path: '/*', title: 'Page Not Found | Build CRM', component: PageNotFound },
  { path: '/reset-password', title: 'Reset Password | Build CRM', component: ResetPassword },
  { path: '/set-password/:token', title: 'Set Password | Build CRM', component: SetPassword },
  { path: '/dashboard/settings/edit-profile', title: 'Edit Profile | Build CRM', component: EditProfile },
  { path: '/quotations', title: 'Quotations | Build CRM', component: Quotation },
  {
    path: 'dashboard/quotations/edit/:number',
    title: 'Edit Building Material Details | Build CRM',
    component: EditBuildingMaterialDetails
  },
  {
    path: 'dashboard/quotations/preview/:number',
    title: 'Quotation Preview | Build CRM',
    component: QuotationPreview
  },
  {
    path: 'dashboard/quotation-form/edit/:number',
    title: 'Edit Quotation Form | Build CRM',
    component: EditQuotation
  }
];

export const protectedRoutes: AppRoute[] = [
  { path: '/dashboard/*', title: 'Page Not Found | Build CRM', component: NotFound },
  { path: '/dashboard', title: 'Overview | Build CRM', component: Overview },
  { path: 'dashboard/customers', title: 'Customers | Build CRM', component: Customers },
  { path: 'dashboard/customers/:number', title: 'Customers | Build CRM', component: CustomerDetails },
  { path: 'dashboard/customers/create-new', title: 'Customers | Build CRM', component: AddCustomer },
  { path: 'dashboard/customers/q', title: 'Customer Search Results | Build CRM', component: CustomerSearchResults },
  { path: 'dashboard/customers/edit/:number', title: 'Edit Customer | Build CRM', component: EditCustomer },
  { path: 'dashboard/material-prices', title: 'Materials | Build CRM', component: MaterialPrices },
  {
    path: 'dashboard/material-prices/edit/:number',
    title: 'Edit Material | Build CRM',
    component: EditMaterialPrice
  },
  { path: 'dashboard/material-prices/:number', title: 'CRM | Build CRM', component: MaterialPriceDetails },
  { path: 'dashboard/material-prices/create-new', title: 'Add Material | Build CRM', component: AddMaterialPrice },
  {
    path: 'dashboard/material-prices/q',
    title: 'Material Search Results | Build CRM',
    component: MaterialSearchResults
  },
  { path: 'dashboard/quotations', title: 'Quotations | Build CRM', component: Quotations },
  { path: 'dashboard/quotations/:number', title: 'Quotations Details | Build CRM', component: QuotationTemplate },
  {
    path: 'dashboard/quotations/q',
    title: 'Quotation Search Results | Build CRM',
    component: QuotationSearchResults
  },
  { path: 'dashboard/settings/invite-user', title: 'Invite User | Build CRM', component: InviteUser },
  { path: 'dashboard/settings/users', title: 'User Management | Build CRM', component: Users },
  { path: 'dashboard/settings/users/edit/:number', title: 'Edit User | Build CRM', component: EditUser },
  { path: 'dashboard/settings/users/:number', title: 'User Details | Build CRM', component: UserDetails },
  { path: 'dashboard/account-settings', title: 'Account Settings | Build CRM', component: Settings },
  { path: 'dashboard/inventory/warehouse', title: 'Warehouse Inventory | Build CRM', component: WarehouseInventory },
  { path: 'dashboard/inventory/stock-movement', title: 'Stock In / Out | Build CRM', component: StockMovement },
  {
    path: 'dashboard/inventory/project-allocation',
    title: 'Project Allocation | Build CRM',
    component: ProjectAllocation
  },
  { path: 'dashboard/inventory/add-warehouse', title: 'Add Warehouse | Build CRM', component: AddWarehouse },
  {
    path: 'dashboard/inventory/add-inventory-item',
    title: 'Add Inventory Item | Build CRM',
    component: AddInventoryItem
  },
  {
    path: 'dashboard/inventory/warehouse/add-warehouse',
    title: 'Create Warehouse | Build CRM',
    component: AddWarehouse
  },
  {
    path: 'dashboard/inventory/warehouse/edit/:number',
    title: 'Edit Inventory Item | Build CRM',
    component: EditInventoryItem
  },
  {
    path: 'dashboard/inventory/warehouse/create-new',
    title: 'Create Inventory Item | Build CRM',
    component: AddInventoryItem
  },
  {
    path: 'dashboard/inventory/stock-movement/create-new',
    title: 'Record Stock Movement | Build CRM',
    component: AddStockMovement
  },
  {
    path: 'dashboard/inventory/project-allocation/create-new',
    title: 'Allocate Project Materials | Build CRM',
    component: AddProjectAllocation
  },
  { path: 'dashboard/inventory/warehouses', title: 'Warehouses | Build CRM', component: Warehouses },
  {
    path: 'dashboard/inventory/warehouses/create-new',
    title: 'Create Warehouse | Build CRM',
    component: AddWarehouse
  },
  {
    path: 'dashboard/inventory/warehouses/edit/:number',
    title: 'Edit Warehouse | Build CRM',
    component: AddWarehouse
  },
  {
    path: 'dashboard/inventory/warehouses/:number',
    title: 'Warehouse Details | Build CRM',
    component: WarehouseDetails
  },
  { path: 'dashboard/work-activities', title: 'Work Activities | Build CRM', component: WorkActivities },
  {
    path: 'dashboard/work-activities/create-new',
    title: 'Create Work Activity | Build CRM',
    component: AddWorkActivity
  },
  {
    path: 'dashboard/work-activities/edit/:number',
    title: 'Edit Work Activity | Build CRM',
    component: EditWorkActivity
  },
  { path: 'dashboard/personnel', title: 'Personnel | Build CRM', component: Personnel },
  { path: 'dashboard/personnel/create-new', title: 'Add Personnel | Build CRM', component: AddPersonnel },
  {
    path: 'dashboard/personnel/edit/:number',
    title: 'Edit Personnel | Build CRM',
    component: AddPersonnel
  },
  {
    path: 'dashboard/inventory/warehouse/:number',
    title: 'Warehouse Details | Build CRM',
    component: WarehouseDetails
  }
];
