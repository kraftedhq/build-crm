import { z } from "zod";

export const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value ?? "");

export const customerSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required."),
  other_name: z.string().trim().min(1, "Last name is required."),
  email_address: z.email({ error: "Enter a valid email address." }),
  phone_number: optionalText,
  street_address: z.string().trim().min(1, "Address is required."),
  alternative_street_address: optionalText,
  city: optionalText,
  province: optionalText,
  postal_code: optionalText,
  status: z.enum(["ACTIVE", "INACTIVE"]).optional()
});

export const supplierSchema = z.object({
  name: z.string().trim().min(1, "Supplier name is required."),
  contact_name: optionalText,
  email_address: z
    .union([z.email({ error: "Enter a valid email address." }), z.literal("")])
    .optional()
    .transform((value) => value ?? ""),
  phone_number: optionalText,
  street_address: optionalText,
  city: optionalText,
  province: optionalText,
  postal_code: optionalText,
  tax_number: optionalText,
  status: z.enum(["ACTIVE", "INACTIVE"]),
  notes: optionalText
});

export const materialPriceSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  unit_cost: z.number({ error: "Enter a valid cost." }).nonnegative("Cost cannot be negative.")
});

export const warehouseSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  location: optionalText,
  total_square_metres: z
    .number({ error: "Enter a valid area." })
    .nonnegative("Area cannot be negative.")
    .optional()
    .transform((value) => value ?? 0)
});

export const personnelSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(255),
  email: z
    .union([z.email({ error: "Enter a valid email address." }), z.literal("")])
    .optional()
    .transform((value) => value ?? ""),
  phone: optionalText,
  role: optionalText,
  job_title: optionalText,
  department: optionalText,
  address: optionalText,
  status: z.enum(["ACTIVE", "INACTIVE"]),
  notes: optionalText,
  gender: optionalText
});

export const inventorySchema = z.object({
  material_number: z.string().min(1, "Material is required."),
  warehouse_number: z.string().min(1, "Warehouse is required."),
  quantity: z.number({ error: "Enter a quantity." }).nonnegative("Quantity cannot be negative."),
  reorder_level: z.number({ error: "Enter a reorder level." }).nonnegative("Reorder level cannot be negative.")
});

export const stockMovementSchema = z.object({
  material_number: z.string().min(1, "Material is required."),
  warehouse_number: z.string().min(1, "Warehouse is required."),
  movement_type: z.enum(["IN", "OUT"]),
  quantity: z.number({ error: "Enter a quantity." }).positive("Quantity must be greater than zero."),
  reference: optionalText,
  notes: optionalText
});

export const projectAllocationSchema = z.object({
  project_number: z.string().min(1, "Project is required."),
  material_number: z.string().min(1, "Material is required."),
  warehouse_number: z.string().min(1, "Warehouse is required."),
  quantity: z.number({ error: "Enter a quantity." }).positive("Quantity must be greater than zero.")
});

export const quotationSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required."),
  other_name: z.string().trim().min(1, "Last name is required."),
  email_address: z.email({ error: "Enter a valid email address." }),
  status: z.enum(["DRAFT", "SENT", "REVISED", "EXPIRED", "CANCELLED", "CONVERTED"]),
  phone_number: optionalText,
  street_address: optionalText,
  city: optionalText,
  province: optionalText,
  quotation_total: z.number({ error: "Enter a quotation total." }).nonnegative("Quotation total cannot be negative."),
  postal_code: optionalText,
  building_type: optionalText
});

export const workActivitySchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  stage: z.enum(["PLANNED", "IN_PROGRESS", "DONE", "ON_HOLD"]),
  customer_number: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  address: optionalText,
  description: optionalText,
  assigned_person: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  estimate: z.number({ error: "Enter an estimate." }).nonnegative("Estimate cannot be negative."),
  notes: optionalText,
  people_involved: optionalText,
  tools_needed: optionalText,
  in_charge: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  start_date: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  estimated_completion_date: z
    .string()
    .optional()
    .transform((value) => value ?? "")
});

export const requisitionSchema = z.object({
  tenant_id: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  project_id: optionalText,
  number: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  title: z.string().trim().min(1, "Title is required."),
  description: optionalText,
  status: z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"]),
  requested_by: optionalText,
  approved_by: optionalText,
  department: optionalText,
  required_date: optionalText,
  submitted_at: optionalText,
  approved_at: optionalText,
  notes: optionalText
});

export const purchaseOrderSchema = z.object({
  tenant_id: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  project_id: optionalText,
  requisition_id: optionalText,
  supplier_id: optionalText,
  number: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  status: z.enum(["DRAFT", "SENT", "ACKNOWLEDGED", "PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED", "CLOSED"]),
  currency_code: z.string().trim().min(1, "Currency is required."),
  order_date: optionalText,
  expected_date: optionalText,
  subtotal: z.number({ error: "Enter subtotal." }).nonnegative("Subtotal cannot be negative."),
  tax_total: z.number({ error: "Enter tax total." }).nonnegative("Tax cannot be negative."),
  grand_total: z.number({ error: "Enter grand total." }).nonnegative("Grand total cannot be negative."),
  payment_terms: optionalText,
  delivery_address: optionalText,
  notes: optionalText,
  created_by: z
    .string()
    .optional()
    .transform((value) => value ?? "")
});

export const bidSchema = z.object({
  tenant_id: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  project_id: optionalText,
  number: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  title: z.string().trim().min(1, "Title is required."),
  description: optionalText,
  status: z.enum(["DRAFT", "OPEN", "CLOSED", "EVALUATION", "AWARDED", "CANCELLED"]),
  published_at: optionalText,
  submission_deadline: optionalText,
  opening_date: optionalText,
  awarded_to: optionalText,
  currency_code: z.string().trim().min(1, "Currency is required."),
  estimated_value: z.number({ error: "Enter an estimated value." }).nonnegative("Estimated value cannot be negative."),
  documents: z.array(z.string()).optional().default([]),
  notes: optionalText,
  created_by: z
    .string()
    .optional()
    .transform((value) => value ?? "")
});

export const subcontractSchema = z.object({
  tenant_id: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  project_id: optionalText,
  supplier_id: optionalText,
  number: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  title: z.string().trim().min(1, "Title is required."),
  description: optionalText,
  status: z.enum(["DRAFT", "ACTIVE", "SUSPENDED", "COMPLETED", "TERMINATED", "CANCELLED"]),
  currency_code: z.string().trim().min(1, "Currency is required."),
  contract_date: optionalText,
  start_date: optionalText,
  end_date: optionalText,
  contract_value: z.number({ error: "Enter a contract value." }).nonnegative("Contract value cannot be negative."),
  retention_percent: z.number({ error: "Enter retention." }).min(0).max(100),
  payment_terms: optionalText,
  scope_of_work: optionalText,
  notes: optionalText,
  created_by: z
    .string()
    .optional()
    .transform((value) => value ?? "")
});

export const inviteUserSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required."),
  other_name: z.string().trim().min(1, "Last name is required."),
  email: z.email({ error: "Enter a valid email address." }),
  telephone: z
    .string()
    .trim()
    .optional()
    .transform((value) => value ?? ""),
  role: z.enum(["ADMIN", "STAFF"])
});

export const updateManagedUserSchema = z.object({
  first_name: z.string().trim().min(1, "First name is required."),
  other_name: z.string().trim().min(1, "Last name is required."),
  email: z.email({ error: "Enter a valid email address." }),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((value) => value ?? ""),
  role: z.enum(["ADMIN", "STAFF"]),
  status: z.enum(["ACTIVE", "INACTIVE", "DEACTIVATED"])
});

export const payrollSchema = z
  .object({
    personnel_id: z.string().trim().min(1, "Personnel is required."),
    period_start: z.string().trim().min(1, "Start date is required."),
    period_end: z.string().trim().min(1, "End date is required."),
    status: z.enum(["DRAFT", "APPROVED", "PAID", "CANCELLED"]),
    currency_code: z.string().trim().min(3, "Enter a currency code.").max(3),
    basic_salary: z.number({ error: "Enter basic salary." }).nonnegative("Salary cannot be negative."),
    allowances: z.number({ error: "Enter allowances." }).nonnegative("Allowances cannot be negative."),
    deductions: z.number({ error: "Enter deductions." }).nonnegative("Deductions cannot be negative."),
    paid_at: optionalText,
    notes: optionalText
  })
  .refine((value) => value.period_end >= value.period_start, {
    message: "End date cannot be before start date.",
    path: ["period_end"]
  });
