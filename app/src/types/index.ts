export interface Customer {
  number: string;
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
  number: string;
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

export type SupplierPayload = Omit<Supplier, "number" | "created_at" | "updated_at">;

export interface MaterialPrice {
  number: string;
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
  number: string;
  name: string;
}

export interface Warehouse {
  number: string;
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
  number: string;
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
  reference?: string;
  notes?: string;
}

export interface StockMovementPayload {
  material_number: string;
  warehouse_number: string;
  movement_type: StockMovementType;
  quantity: number;
  reference: string;
  notes: string;
}

export interface QuotationOption {
  number: string;
  generated_quotation_number?: string;
}

export type QuotationStatus = "DRAFT" | "SENT" | "REVISED" | "EXPIRED" | "CANCELLED" | "CONVERTED";

export interface Quotation {
  number: string;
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
  number: string;
  project_number: string;
  material_name: string;
  warehouse_name: string;
  quantity: number;
  status: string;
  allocation_date: string;
}

export interface ProjectAllocationPayload {
  project_number: string;
  material_number: string;
  warehouse_number: string;
  quantity: number;
}

export type WorkActivityStage = "PLANNED" | "IN_PROGRESS" | "DONE" | "ON_HOLD";

export interface WorkActivity {
  number: string;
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
  number: string;
  name: string;
  stage: WorkActivityStage;
  position: number;
  activities: WorkActivity[];
}

export type WorkActivityPayload = Omit<WorkActivity, "number" | "assigned_person_name" | "in_charge_name">;

export type PersonnelStatus = "ACTIVE" | "INACTIVE";

export interface Personnel {
  number: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  job_title: string;
  department: string;
  address: string;
  status: PersonnelStatus;
  notes: string;
}

export type PersonnelPayload = Omit<Personnel, "number">;

export type ManagedUserRole = "ADMIN" | "STAFF";
export type ManagedUserStatus = "ACTIVE" | "INACTIVE" | "DEACTIVATED";

export interface ManagedUser {
  number: string;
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
