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

export type ProjectStatus = "PLANNED" | "IN_PROGRESS" | "ON_HOLD" | "COMPLETED" | "CANCELLED";

export interface Project {
  id: string;
  number: string;
  customer_id?: string | null;
  customer_details?: Customer;
  name: string;
  description?: string;
  status: ProjectStatus;
  address?: string;
  start_date?: string | null;
  end_date?: string | null;
  budget: number;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export type ProjectPayload = Omit<Project, "id" | "number" | "status" | "created_at" | "updated_at"> & {
  status?: ProjectStatus;
};

export interface CustomerQuotation {
  id?: string;
  generated_quotation_number?: string;
  quotation_number?: string;
  created_at: string;
  status: string;
  no_of_bays?: number;
  bay_size?: number;
  building_width?: number;
  building_width_units?: string;
  building_height?: number;
  building_height_units?: string;
  roof_shape?: string;
  quotation_total?: number;
  grand_total?: number;
}

export const quotationStatuses = [
  { value: "ALL", label: "ALL STATUSES" },
  { value: "DRAFT", label: "DRAFT" },
  { value: "SENT", label: "SENT" },
  { value: "REVISED", label: "REVISED" },
  { value: "EXPIRED", label: "EXPIRED" },
  { value: "CANCELLED", label: "CANCELLED" },
  { value: "CONVERTED", label: "CONVERTED" }
];

export type SupplierStatus = "ACTIVE" | "INACTIVE";

export interface Supplier {
  id: string;
  number: string;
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
  number: string;
  movement_date: string;
  material_name: string;
  warehouse_name: string;
  movement_type: StockMovementType;
  quantity: number;
  notes?: string;
}

export interface StockMovementPayload {
  material_id: string;
  warehouse_id: string;
  movement_type: StockMovementType;
  quantity: number;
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
  customer?: string;
  customer_details?: Customer;
  first_name?: string;
  other_name?: string;
  status: QuotationStatus | string;
  email_address?: string;
  phone_number?: string;
  street_address?: string;
  postal_code?: string;
  city?: string;
  province?: string;
}

export interface QuotationPayload {
  quotation_number?: string;
  salesperson_id?: string;
  issue_date?: string;
  valid_until?: string;
  reference?: string;
  title?: string;
  discount_type?: "PERCENT" | "AMOUNT";
  discount_value?: number;
  shipping_charges?: number;
  adjustment?: number;
  notes?: string;
  terms_and_conditions?: string;
  customer_id: string;
  customer_details: Customer;
  first_name: string;
  other_name: string;
  email_address: string;
  status: QuotationStatus;
  phone_number: string;
  street_address: string;
  city: string;
  province: string;
  postal_code: string;
  currency_code: string;
  subtotal: number;
  discount_total: number;
  tax_total: number;
  grand_total: number;
  lines: Array<{
    kind: "item" | "header" | "subtotal";
    line_number: number;
    description: string;
    item_code: string;
    unit_of_measure: string;
    quantity: number;
    unit_price: number;
    discount_type: string;
    discount_value: number;
    discount_amount: number;
    tax_rate: number;
    tax_amount: number;
    line_subtotal: number;
    line_total: number;
  }>;
}

export interface ProjectAllocation {
  project_id: string;
  project_name: string;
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
  project_id?: string | null;
  project_name?: string;
  customer_number: string;
  customer_id?: string;
  customer_name?: string;
  address: string;
  epic?: string;
  number?: string;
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
  created_at: string;
}

export interface WorkActivityColumn {
  id: string;
  number?: string;
  name: string;
  stage: WorkActivityStage;
  position: number;
  activities: WorkActivity[];
}

export type WorkActivityPayload = Omit<
  WorkActivity,
  "id" | "number" | "assigned_person_name" | "in_charge_name" | "created_at"
>;

export type PersonnelStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED" | "ON_LEAVE" | "TERMINATED";

export const PERSONNEL_STATUS_OPTIONS = [
  { value: "ACTIVE", label: "ACTIVE" },
  { value: "INACTIVE", label: "INACTIVE" },
  { value: "SUSPENDED", label: "SUSPENDED" },
  { value: "ON_LEAVE", label: "ON LEAVE" },
  { value: "TERMINATED", label: "TERMINATED" }
] as const;

export const PERSONNEL_GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "NON_BINARY", label: "Non-binary" },
  { value: "OTHER", label: "Other" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" }
] as const;

export type PersonnelGender = (typeof PERSONNEL_GENDER_OPTIONS)[number]["value"];

export interface Department {
  id: string;
  name: string;
  description: string;
  headed_by: string | null;
  personnel_count: number;
  head?: Personnel | null;
  personnel?: Personnel[] | null;
  created_at?: string;
  updated_at?: string;
}

export type DepartmentPayload = Pick<Department, "name" | "description" | "headed_by">;

export interface PersonnelTitle {
  id: string;
  name: string;
  created_at: string;
}

export interface Personnel {
  id: string;
  number: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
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

export interface RequisitionItem {
  kind: "item" | "header" | "subtotal";
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  unit_of_measure: string;
}

export interface Requisition {
  id: string;
  tenant_id?: string;
  number?: string;
  project_id?: string;
  project?: Project;
  title: string;
  description: string;
  status: RequisitionStatus;
  requested_by?: string;
  approved_by?: string;
  department?: string;
  required_date?: string;
  submitted_at?: string;
  approved_at?: string;
  notes?: string;
  items: RequisitionItem[];
  created_at?: string;
  updated_at?: string;
}

export type RequisitionPayload = Omit<Requisition, "created_at" | "updated_at">;

export type PurchaseOrderStatus =
  "DRAFT" | "SENT" | "ACKNOWLEDGED" | "PARTIALLY_RECEIVED" | "RECEIVED" | "CANCELLED" | "CLOSED";

export interface PurchaseOrder {
  id: string;
  tenant_id: string;
  number: string;
  project_id?: string;
  project?: Project;
  requisition_id?: string;
  requisition?: Requisition;
  supplier_id?: string;
  supplier?: Supplier;
  status: PurchaseOrderStatus;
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

export type ContractStatus = "DRAFT" | "ACTIVE" | "SUSPENDED" | "COMPLETED" | "TERMINATED" | "CANCELLED";

export interface Contract {
  id: string;
  customer_id?: string;
  project_id?: string;
  supplier_id?: string;
  customer?: Customer;
  project?: Project;
  supplier?: Supplier;
  number: string;
  title: string;
  description: string;
  status: ContractStatus;
  contract_date?: string;
  start_date?: string;
  end_date?: string;
  contract_value: number;
  retention_percent: number;
  payment_terms?: string;
  scope_of_work?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export type ContractPayload = Omit<Contract, "number" | "created_at" | "updated_at"> & {
  number?: string;
};

export type PayrollStatus = "DRAFT" | "APPROVED" | "PAID" | "CANCELLED";

export const PAYROLL_AMOUNT_FIELDS = [
  { name: "basic_salary", label: "Basic salary" },
  { name: "allowances", label: "Allowances" },
  { name: "deductions", label: "Deductions" }
] as const;

export const PAYROLL_STATUS_OPTIONS = [
  { value: "DRAFT", label: "DRAFT" },
  { value: "APPROVED", label: "APPROVED" },
  { value: "PAID", label: "PAID" },
  { value: "CANCELLED", label: "CANCELLED" }
] as const;

export interface Payroll {
  id: string;
  tenant_id: string;
  personnel_id: string;
  personnel?: Personnel;
  period_start: string;
  period_end: string;
  status: PayrollStatus;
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

export type PayrollPayload = Omit<Payroll, "id" | "net_pay" | "created_at" | "updated_at" | "personnel">;
