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
  { path: '/', title: 'Signin | RB Buildings', component: SignIn },
  { path: '/*', title: 'Page Not Found | RB Buildings', component: PageNotFound },
  { path: '/reset-password', title: 'Reset Password | RB Buildings', component: ResetPassword },
  { path: '/set-password/:token', title: 'Set Password | RB Buildings', component: SetPassword },
  { path: '/dashboard/settings/edit-profile', title: 'Edit Profile | RB Buildings', component: EditProfile },
  { path: '/quotations', title: 'Quotations | RB Buildings', component: Quotation },
  {
    path: 'dashboard/quotations/edit/:number',
    title: 'Edit Building Material Details | RB Buildings',
    component: EditBuildingMaterialDetails
  },
  {
    path: 'dashboard/quotations/preview/:number',
    title: 'Quotation Preview | RB Buildings',
    component: QuotationPreview
  },
  {
    path: 'dashboard/quotation-form/edit/:number',
    title: 'Edit Quotation Form | RB Buildings',
    component: EditQuotation
  }
];

export const protectedRoutes: AppRoute[] = [
  { path: '/dashboard/*', title: 'Page Not Found | RB Buildings', component: NotFound },
  { path: '/dashboard', title: 'Overview | RB Buildings', component: Overview },
  { path: 'dashboard/customers', title: 'Customers | RB Buildings', component: Customers },
  { path: 'dashboard/customers/:number', title: 'Customers | RB Buildings', component: CustomerDetails },
  { path: 'dashboard/customers/create-new', title: 'Customers | RB Buildings', component: AddCustomer },
  { path: 'dashboard/customers/q', title: 'Customer Search Results | RB Buildings', component: CustomerSearchResults },
  { path: 'dashboard/customers/edit/:number', title: 'Edit Customer | RB Buildings', component: EditCustomer },
  { path: 'dashboard/material-prices', title: 'Materials | RB Buildings', component: MaterialPrices },
  {
    path: 'dashboard/material-prices/edit/:number',
    title: 'Edit Material | RB Buildings',
    component: EditMaterialPrice
  },
  { path: 'dashboard/material-prices/:number', title: 'CRM | RB Buildings', component: MaterialPriceDetails },
  { path: 'dashboard/material-prices/create-new', title: 'Add Material | RB Buildings', component: AddMaterialPrice },
  {
    path: 'dashboard/material-prices/q',
    title: 'Material Search Results | RB Buildings',
    component: MaterialSearchResults
  },
  { path: 'dashboard/quotations', title: 'Quotations | RB Buildings', component: Quotations },
  { path: 'dashboard/quotations/:number', title: 'Quotations Details | RB Buildings', component: QuotationTemplate },
  {
    path: 'dashboard/quotations/q',
    title: 'Quotation Search Results | RB Buildings',
    component: QuotationSearchResults
  },
  { path: 'dashboard/settings/invite-user', title: 'Invite User | RB Buildings', component: InviteUser },
  { path: 'dashboard/settings/users', title: 'User Management | RB Buildings', component: Users },
  { path: 'dashboard/settings/users/edit/:number', title: 'Edit User | RB Buildings', component: EditUser },
  { path: 'dashboard/settings/users/:number', title: 'User Details | RB Buildings', component: UserDetails },
  { path: 'dashboard/account-settings', title: 'Account Settings | RB Buildings', component: Settings },
  { path: 'dashboard/inventory/warehouse', title: 'Warehouse Inventory | RB Buildings', component: WarehouseInventory },
  { path: 'dashboard/inventory/stock-movement', title: 'Stock In / Out | RB Buildings', component: StockMovement },
  {
    path: 'dashboard/inventory/project-allocation',
    title: 'Project Allocation | RB Buildings',
    component: ProjectAllocation
  },
  { path: 'dashboard/inventory/add-warehouse', title: 'Add Warehouse | RB Buildings', component: AddWarehouse },
  {
    path: 'dashboard/inventory/add-inventory-item',
    title: 'Add Inventory Item | RB Buildings',
    component: AddInventoryItem
  },
  {
    path: 'dashboard/inventory/warehouse/add-warehouse',
    title: 'Create Warehouse | RB Buildings',
    component: AddWarehouse
  },
  {
    path: 'dashboard/inventory/warehouse/edit/:number',
    title: 'Edit Inventory Item | RB Buildings',
    component: EditInventoryItem
  },
  {
    path: 'dashboard/inventory/warehouse/create-new',
    title: 'Create Inventory Item | RB Buildings',
    component: AddInventoryItem
  },
  {
    path: 'dashboard/inventory/stock-movement/create-new',
    title: 'Record Stock Movement | RB Buildings',
    component: AddStockMovement
  },
  {
    path: 'dashboard/inventory/project-allocation/create-new',
    title: 'Allocate Project Materials | RB Buildings',
    component: AddProjectAllocation
  },
  { path: 'dashboard/inventory/warehouses', title: 'Warehouses | RB Buildings', component: Warehouses },
  {
    path: 'dashboard/inventory/warehouses/create-new',
    title: 'Create Warehouse | RB Buildings',
    component: AddWarehouse
  },
  { path: 'dashboard/work-activities', title: 'Work Activities | RB Buildings', component: WorkActivities },
  {
    path: 'dashboard/work-activities/create-new',
    title: 'Create Work Activity | RB Buildings',
    component: AddWorkActivity
  },
  {
    path: 'dashboard/work-activities/edit/:number',
    title: 'Edit Work Activity | RB Buildings',
    component: EditWorkActivity
  },
  { path: 'dashboard/personnel', title: 'Personnel | RB Buildings', component: Personnel },
  { path: 'dashboard/personnel/create-new', title: 'Add Personnel | RB Buildings', component: AddPersonnel },
  {
    path: 'dashboard/personnel/edit/:number',
    title: 'Edit Personnel | RB Buildings',
    component: EditPersonnel
  }
];
