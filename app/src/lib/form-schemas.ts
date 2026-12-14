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

export const projectSchema = z.object({
  customer_id: optionalText,
  name: z.string().trim().min(1, "Project name is required.").max(255),
  description: optionalText,
  address: optionalText,
  start_date: optionalText,
  end_date: optionalText,
  budget: z.number({ error: "Enter a valid budget." }).nonnegative("Budget cannot be negative."),
  status: z.enum(["PLANNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]).optional()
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
  job_title: optionalText,
  department: optionalText,
  address: optionalText,
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED", "ON_LEAVE", "TERMINATED"]),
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
  material_id: z.string().min(1, "Material is required."),
  warehouse_id: z.string().min(1, "Warehouse is required."),
  movement_type: z.enum(["IN", "OUT"]),
  quantity: z.number({ error: "Enter a quantity." }).positive("Quantity must be greater than zero."),
  notes: optionalText
});

export const projectAllocationSchema = z.object({
  project_id: z.string().min(1, "Project is required."),
  material_id: z.string().min(1, "Material is required."),
  warehouse_id: z.string().min(1, "Warehouse is required."),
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
  postal_code: optionalText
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

const requisitionLineSchema = z
  .object({
    kind: z.enum(["item", "header", "subtotal"]),
    description: z.string(),
    quantity: z
      .string()
      .trim()
      .transform((value) => (value === "" ? 0 : Number(value)))
      .pipe(z.number().finite().nonnegative("Quantity cannot be negative.")),
    unit_price: z
      .string()
      .trim()
      .transform((value) => (value === "" ? 0 : Number(value)))
      .pipe(z.number().finite().nonnegative("Rate cannot be negative.")),
    tax_rate: z.enum(["0", "18"]).transform(Number),
    unit_of_measure: z.string().trim()
  })
  .superRefine((line, context) => {
    if (line.kind !== "subtotal" && !line.description.trim()) {
      context.addIssue({ code: "custom", path: ["description"], message: "Item details are required." });
    }
    if (line.kind === "item" && line.quantity <= 0) {
      context.addIssue({ code: "custom", path: ["quantity"], message: "Quantity must be greater than 0." });
    }
    if (line.kind === "item" && !line.unit_of_measure) {
      context.addIssue({ code: "custom", path: ["unit_of_measure"], message: "Unit is required." });
    }
  });

export const requisitionSchema = z.object({
  id: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
  project_id: optionalText,
  title: z.string().trim().min(1, "Title is required."),
  description: optionalText,
  status: z.enum(["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"]),
  approved_by: optionalText,
  department: optionalText,
  required_date: optionalText,
  submitted_at: optionalText,
  approved_at: optionalText,
  notes: optionalText,
  items: z
    .array(requisitionLineSchema)
    .min(1, "Add at least one item.")
    .refine((items) => items.some((line) => line.kind === "item"), "Add at least one requested item.")
});

export const purchaseOrderSchema = z.object({
  project_id: optionalText,
  requisition_id: optionalText,
  supplier_id: optionalText,
  number: z.string().trim().optional().default(""),
  status: z.enum(["DRAFT", "SENT", "ACKNOWLEDGED", "PARTIALLY_RECEIVED", "RECEIVED", "CANCELLED", "CLOSED"]),
  order_date: optionalText,
  expected_date: optionalText,
  subtotal: z.coerce.number({ error: "Enter subtotal." }).nonnegative("Subtotal cannot be negative."),
  tax_total: z.coerce.number({ error: "Enter tax total." }).nonnegative("Tax cannot be negative."),
  grand_total: z.coerce.number({ error: "Enter grand total." }).nonnegative("Grand total cannot be negative."),
  payment_terms: optionalText,
  delivery_address: optionalText,
  notes: optionalText
});

export const bidSchema = z.object({
  tenant_id: z.string().trim().min(1, "Tenant ID is required."),
  project_id: optionalText,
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
  created_by: z.string().trim().min(1, "Created by is required.")
});

export const contractSchema = z.object({
  customer_id: optionalText,
  project_id: optionalText,
  supplier_id: optionalText,
  number: z.string().trim().optional().default(""),
  title: z.string().trim().min(1, "Title is required."),
  description: optionalText,
  status: z.enum(["DRAFT", "ACTIVE", "SUSPENDED", "COMPLETED", "TERMINATED", "CANCELLED"]),
  contract_date: optionalText,
  start_date: optionalText,
  end_date: optionalText,
  contract_value: z.number({ error: "Enter a contract value." }).nonnegative("Contract value cannot be negative."),
  retention_percent: z
    .number({ error: "Enter retention." })
    .min(0, "Retention cannot be negative.")
    .max(100, "Retention cannot exceed 100%"),
  payment_terms: optionalText,
  scope_of_work: optionalText,
  notes: optionalText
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
  status: z.enum(["ACTIVE", "INACTIVE", "PENDING"])
});

export const payrollSchema = z
  .object({
    personnel_id: z.string().trim().min(1, "Personnel is required."),
    period_start: z.string().trim().min(1, "Start date is required."),
    period_end: z.string().trim().min(1, "End date is required."),
    status: z.enum(["DRAFT", "APPROVED", "PAID", "CANCELLED"]),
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

const dateString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.");

export const statusSchema = z.enum(["DRAFT", "SENT", "REVISED", "EXPIRED", "CANCELLED", "CONVERTED"]);

export const discountTypeSchema = z.enum(["PERCENT", "AMOUNT"]);
export const intentSchema = z.enum(["DRAFT", "SENT"]);
const taxRateSchema = z.enum(["0", "18"]);

const emptyToUndefined = z
  .string()
  .trim()
  .transform((v) => v || undefined);

export const rowKindSchema = z.enum(["item", "header", "subtotal"]);

export const lineInputSchema = z.object({
  id: z.string(),
  kind: rowKindSchema,
  description: z.string(),
  quantity: z.string(),
  unit_price: z.string(),
  tax_rate: taxRateSchema
});

export const formFieldsSchema = z
  .object({
    quote_number: z.string().trim().min(1, "Quotation number is required."),
    quote_date: z.string().trim().min(1, "Quote date is required.").pipe(dateString),
    expiry_date: z.union([z.literal(""), dateString]),
    reference: emptyToUndefined,
    subject: emptyToUndefined,
    customer_notes: emptyToUndefined,
    terms: emptyToUndefined
  })
  .superRefine((v, ctx) => {
    if (v.expiry_date && v.quote_date && v.expiry_date < v.quote_date) {
      ctx.addIssue({
        code: "custom",
        message: "Expiry date cannot be before the quote date.",
        path: ["expiry_date"]
      });
    }
  });

const payloadLineSchema = z.object({
  kind: rowKindSchema,
  line_number: z.number().int().positive(),
  description: z.string(),
  item_code: z.string(),
  unit_of_measure: z.string(),
  quantity: z.number().nonnegative(),
  unit_price: z.number().nonnegative(),
  discount_type: z.literal("NONE"),
  discount_value: z.number().nonnegative(),
  discount_amount: z.number().nonnegative(),
  tax_rate: z.number().nonnegative(),
  tax_amount: z.number().nonnegative(),
  line_subtotal: z.number().nonnegative(),
  line_total: z.number().nonnegative()
});

export const quotationPayloadSchema = z
  .object({
    quotation_number: z.string().trim().min(1, "Quotation number is required."),
    salesperson_id: z.string().optional(),
    issue_date: z.string().optional(),
    valid_until: z.string().optional(),
    reference: z.string().optional(),
    title: z.string().optional(),
    discount_type: discountTypeSchema,
    discount_value: z.number().nonnegative("Discount cannot be negative."),
    shipping_charges: z.number().nonnegative("Shipping charges cannot be negative."),
    adjustment: z.number(),
    notes: z.string().optional(),
    terms_and_conditions: z.string().optional(),
    customer_id: z.string().min(1, "Select a customer before saving the quotation."),
    first_name: z.string().trim().min(1, "Customer first name is required."),
    other_name: z.string().trim().optional(),
    email_address: z.string().trim().optional(),
    status: statusSchema,
    phone_number: z.string().optional(),
    street_address: z.string().optional(),
    city: z.string().optional(),
    province: z.string().optional(),
    postal_code: z.string().optional(),
    customer_details: customerSchema,
    currency_code: z.string(),
    subtotal: z.number().nonnegative("Subtotal cannot be negative."),
    discount_total: z.number().nonnegative("Discount cannot be negative."),
    tax_total: z.number().nonnegative("Tax cannot be negative."),
    grand_total: z.number().nonnegative("Grand total cannot be negative."),
    lines: z
      .array(payloadLineSchema)
      .min(1, "Add at least one quotation line.")
      .superRefine((lines, ctx) => {
        lines.forEach((line, index) => {
          if (line.kind === "item" && !line.description.trim()) {
            ctx.addIssue({
              code: "custom",
              message: `Item ${index + 1} description is required.`,
              path: [index, "description"]
            });
          }
          if (line.kind === "item" && line.quantity <= 0) {
            ctx.addIssue({
              code: "custom",
              message: `Item ${index + 1} quantity must be greater than zero.`,
              path: [index, "quantity"]
            });
          }
        });
      })
  })
  .superRefine((p, ctx) => {
    if (p.discount_type === "PERCENT" && p.discount_value > 100) {
      ctx.addIssue({ code: "custom", message: "Discount cannot exceed 100%.", path: ["discount_value"] });
    }
    if (p.discount_type === "AMOUNT" && p.discount_value > p.subtotal) {
      ctx.addIssue({ code: "custom", message: "Discount cannot exceed the subtotal.", path: ["discount_value"] });
    }
  });
