export interface Customer {
  id: string;
  generated_customer_number?: string;
  first_name: string;
  other_name: string;
  name?: string;
  status: string;
  postal_code?: string;
  city?: string;
  phone_number?: string;
  email_address?: string;
  street_address?: string;
  alternative_street_address?: string;
  province?: string;
}

export interface CustomerPayload {
  first_name: string;
  other_name: string;
  email_address: string;
  phone_number: string;
  street_address: string;
  alternative_street_address: string;
  city: string;
  province: string;
  postal_code: string;
  status?: string;
}

export interface CustomerQuotation {
  generated_quotation_number: string;
  created_at: string;
  status: string;
  building_type: string;
  no_of_bays: number;
  bay_size: number;
  building_width: number;
  building_width_units: string;
  building_height: number;
  building_height_units: string;
  roof_shape: string;
  quotation_total: number;
}

export type SupplierStatus = "ACTIVE" | "INACTIVE";

export interface Supplier {
  id: string;
  name: string;
  contact_name: string;
  email_address: string;
  phone_number: string;
  street_address: string;
  city: string;
  province: string;
  postal_code: string;
  tax_number: string;
  status: SupplierStatus | string;
  notes: string;
  created_at?: string;
  updated_at?: string;
}

export type SupplierPayload = Omit<Supplier, "id" | "number" | "created_at" | "updated_at">;

export interface MaterialPrice {
  id: string;
  name: string;
  unit_cost: number;
  created_at?: string;
  updated_at?: string;
}

export interface MaterialPricePayload {
  name: string;
  unit_cost: number;
}

export interface MaterialOption {
  id: string;
  name: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location?: string;
  total_square_metres: number;
}

export type WarehousePayload = Pick<Warehouse, "name" | "location" | "total_square_metres">;

export interface WarehouseDetailsResponse {
  warehouse: Warehouse;
  inventory_item_count: number;
  total_stock_quantity: number;
}

export interface InventoryItem {
  id: string;
  material_number: string;
  material_name: string;
  warehouse_number: string;
  warehouse_name: string;
  quantity: number;
  reorder_level: number;
  low_stock: boolean;
}

export interface InventoryPayload {
  material_number: string;
  warehouse_number: string;
  quantity: number;
  reorder_level: number;
}

export type StockMovementType = "IN" | "OUT";

export interface StockMovement {
  movement_date: string;
  material_name: string;
  warehouse_name: string;
  movement_type: StockMovementType;
  quantity: number;
  reference?: string;
  notes?: string;
}

export interface StockMovementPayload {
  material_id: string;
  warehouse_id: string;
  movement_type: StockMovementType;
  quantity: number;
  reference: string;
  notes: string;
}

export interface QuotationOption {
  id: string;
  generated_quotation_number?: string;
  quotation_number?: string;
}

export type QuotationStatus = "DRAFT" | "SENT" | "REVISED" | "EXPIRED" | "CANCELLED" | "CONVERTED";

export interface Quotation {
  id: string;
  generated_quotation_number?: string;
  quotation_number?: string;
  created_at: string;
  updated_at?: string;
  customer: string;
  status: QuotationStatus | string;
  email_address?: string;
  phone_number?: string;
  street_address?: string;
  postal_code?: string;
  city?: string;
  province?: string;
  building_type?: string;
}

export interface QuotationPayload {
  first_name: string;
  other_name: string;
  email_address: string;
  status: QuotationStatus;
  phone_number: string;
  street_address: string;
  city: string;
  province: string;
  quotation_total: number;
  postal_code: string;
  building_type: string;
}

export interface ProjectAllocation {
  project_number: string;
  material_name: string;
  warehouse_name: string;
  quantity: number;
  status: string;
  allocation_date: string;
}

export interface ProjectAllocationPayload {
  project_id: string;
  material_id: string;
  warehouse_id: string;
  quantity: number;
}

export type WorkActivityStage = "PLANNED" | "IN_PROGRESS" | "DONE" | "ON_HOLD";

export interface WorkActivity {
  id: string;
  title: string;
  stage: WorkActivityStage;
  position?: number;
  customer_number: string;
  address: string;
  description: string;
  assigned_person: string;
  assigned_person_name?: string;
  estimate: number;
  notes: string;
  people_involved: string;
  tools_needed: string;
  in_charge: string;
  in_charge_name?: string;
  start_date: string;
  estimated_completion_date: string;
}

export interface WorkActivityColumn {
  id: string;
  name: string;
  stage: WorkActivityStage;
  position: number;
  activities: WorkActivity[];
}

export type WorkActivityPayload = Omit<WorkActivity, "id" | "number" | "assigned_person_name" | "in_charge_name">;

export type PersonnelStatus = "ACTIVE" | "INACTIVE";

export const PERSONNEL_GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "NON_BINARY", label: "Non-binary" },
  { value: "OTHER", label: "Other" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" }
] as const;

export type PersonnelGender = (typeof PERSONNEL_GENDER_OPTIONS)[number]["value"];

export interface Personnel {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  role: string;
  job_title: string;
  department: string;
  address: string;
  status: PersonnelStatus;
  notes: string;
}

export type PersonnelPayload = Omit<Personnel, "id" | "number">;

export type ManagedUserRole = "ADMIN" | "STAFF";
export type ManagedUserStatus = "ACTIVE" | "INACTIVE" | "PENDING";

export interface ManagedUser {
  id: string;
  name: string;
  first_name: string;
  other_name: string;
  email: string;
  phone: string;
  role: ManagedUserRole;
  status: ManagedUserStatus;
}

export interface InviteUserPayload {
  first_name: string;
  other_name: string;
  email: string;
  telephone: string;
  role: ManagedUserRole;
}

export interface UpdateManagedUserPayload {
  first_name: string;
  other_name: string;
  email: string;
  phone: string;
  role: ManagedUserRole;
  status: ManagedUserStatus;
}

export type RequisitionStatus = "DRAFT" | "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "COMPLETED";

export interface Requisition {
  id: string;
  tenant_id: string;
  project_id?: string;
  title: string;
  description: string;
  status: RequisitionStatus;
  requested_by: string;
  approved_by?: string;
  department?: string;
  required_date?: string;
  submitted_at?: string;
  approved_at?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export type RequisitionPayload = Omit<Requisition, "created_at" | "updated_at">;

export type PurchaseOrderStatus =
  "DRAFT" | "SENT" | "ACKNOWLEDGED" | "PARTIALLY_RECEIVED" | "RECEIVED" | "CANCELLED" | "CLOSED";

export interface PurchaseOrder {
  id: string;
  tenant_id: string;
  project_id?: string;
  requisition_id?: string;
  supplier_id?: string;
  status: PurchaseOrderStatus;
  currency_code: string;
  order_date?: string;
  expected_date?: string;
  subtotal: number;
  tax_total: number;
  grand_total: number;
  payment_terms?: string;
  delivery_address?: string;
  notes?: string;
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export type PurchaseOrderPayload = Omit<PurchaseOrder, "created_at" | "updated_at">;

export type BidStatus = "DRAFT" | "OPEN" | "CLOSED" | "EVALUATION" | "AWARDED" | "CANCELLED";

export interface Bid {
  id: string;
  tenant_id: string;
  project_id?: string;
  title: string;
  description: string;
  status: BidStatus;
  published_at?: string;
  submission_deadline?: string;
  opening_date?: string;
  awarded_to?: string;
  currency_code: string;
  estimated_value: number;
  documents?: string[];
  notes?: string;
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export type BidPayload = Omit<Bid, "created_at" | "updated_at">;

export type SubcontractStatus = "DRAFT" | "ACTIVE" | "SUSPENDED" | "COMPLETED" | "TERMINATED" | "CANCELLED";

export interface Subcontract {
  id: string;
  tenant_id: string;
  project_id?: string;
  supplier_id?: string;
  title: string;
  description: string;
  status: SubcontractStatus;
  currency_code: string;
  contract_date?: string;
  start_date?: string;
  end_date?: string;
  contract_value: number;
  retention_percent: number;
  payment_terms?: string;
  scope_of_work?: string;
  notes?: string;
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export type SubcontractPayload = Omit<Subcontract, "created_at" | "updated_at">;

export type PayrollStatus = "DRAFT" | "APPROVED" | "PAID" | "CANCELLED";

export interface Payroll {
  id: string;
  tenant_id: string;
  personnel_id: string;
  period_start: string;
  period_end: string;
  status: PayrollStatus;
  currency_code: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_pay: number;
  paid_at?: string;
  notes?: string;
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export type PayrollPayload = Omit<Payroll, "id" | "net_pay" | "created_at" | "updated_at">;
