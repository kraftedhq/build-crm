import { Fragment, type ReactNode, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { Calculator, ChevronDown, CirclePlus, HelpCircle, Info, MoreHorizontal, Settings, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DatePickerSimple } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RemoteSearchSelect, type RemoteSelectOption } from "@/components/ui/remote-search-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import useGetRequest from "@/hooks/use-get-request.tsx";
import usePostRequest from "@/hooks/use-post-request";
import {
  discountTypeSchema,
  formFieldsSchema,
  intentSchema,
  lineInputSchema,
  quotationPayloadSchema,
  type rowKindSchema
} from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import { type Project, type QuotationPayload } from "@/types";

type RowKind = z.infer<typeof rowKindSchema>;

const taxRateSchema = z.enum(["0", "18"]);
const TAX_LABELS: Record<z.infer<typeof taxRateSchema>, string> = {
  "0": "No tax (0%)",
  "18": "VAT (18%)"
};
const itemTableColumns: Array<{ id: string; label: ReactNode; className: string }> = [
  { id: "details", label: "Item details", className: "px-3 py-2 text-left font-medium" },
  { id: "quantity", label: "Quantity", className: "w-32 border-l border-gray-300 px-3 py-2 text-right font-medium" },
  {
    id: "rate",
    label: (
      <span className="inline-flex items-center gap-1.5">
        Rate
        <Calculator className="size-3.5" aria-hidden="true" />
      </span>
    ),
    className: "w-36 border-l border-gray-300 px-3 py-2 text-right font-medium"
  },
  { id: "tax", label: "Tax", className: "w-36 border-l border-gray-300 px-3 py-2 text-left font-medium" },
  { id: "amount", label: "Amount", className: "w-36 border-l border-gray-300 px-3 py-2 text-right font-medium" },
  { id: "actions", label: <span className="sr-only">Row actions</span>, className: "w-0 p-0" }
];

type QuotationLineInput = z.infer<typeof lineInputSchema>;
type EditableLineField = Exclude<keyof QuotationLineInput, "id" | "kind">;
type QuotationFormInput = z.input<typeof formFieldsSchema>;
type QuotationFormOutput = z.output<typeof formFieldsSchema>;

/** "" -> 0, "12.5" -> 12.5, garbage -> 0. Never NaN. */
const numericString = z
  .string()
  .trim()
  .transform((v) => (v === "" ? 0 : Number(v)))
  .pipe(z.number().finite())
  .catch(0);

const num = (value: string) => numericString.parse(value);

/** Remote customer option data is untyped; normalise it once here. */
const text = z
  .string()
  .nullish()
  .transform((v) => v ?? "");
const customerSchema = z.object({
  first_name: text,
  other_name: text,
  email_address: text,
  phone_number: text,
  street_address: text,
  city: text,
  province: text,
  postal_code: text,
  status: z.enum(["ACTIVE", "INACTIVE"]).catch("ACTIVE")
});

type FieldErrors = Record<string, string>;

/** First message per dotted path, e.g. "lines.2.description". */
function collectErrors(issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>, into: FieldErrors) {
  for (const issue of issues) {
    const key = issue.path.map(String).join(".");
    if (!(key in into)) into[key] = issue.message;
  }
}

function createQuotationLine(kind: RowKind = "item"): QuotationLineInput {
  return lineInputSchema.parse({
    id: crypto.randomUUID(),
    kind,
    description: "",
    quantity: "1",
    unit_price: "0",
    tax_rate: "0"
  });
}

function money(value: number) {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Label + control row, label column on the left like Zoho */
function Row({
  label,
  required,
  info,
  children,
  hint,
  error
}: {
  label: string;
  required?: boolean;
  info?: boolean;
  children: ReactNode;
  hint?: string;
  error?: string;
}) {
  return (
    <div className="grid grid-cols-[160px_1fr] items-start gap-4">
      <Label className={`pt-2.5 text-sm font-normal ${required ? "text-foreground" : ""}`}>
        {label}
        {required && "*"}
        {info && <Info className="text-muted-foreground ml-1.5 inline size-3.5" aria-hidden="true" />}
      </Label>
      <div className="space-y-1">
        {children}
        {hint && !error && <p className="text-muted-foreground text-xs">{hint}</p>}
        {error && (
          <p role="alert" className="text-destructive text-xs">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function QuotationCreatePage() {
  const navigate = useNavigate();
  const createQuotation = usePostRequest({ url: "quotations", queryKey: "quotations" });
  const intent = useRef<z.infer<typeof intentSchema>>("DRAFT");
  const form = useForm<z.input<typeof formFieldsSchema>, unknown, z.output<typeof formFieldsSchema>>({
    resolver: zodResolver(formFieldsSchema),
    defaultValues: {
      quote_number: "QT-000001",
      quote_date: today(),
      expiry_date: "",
      reference: "",
      subject: "",
      customer_notes: "Thanks in advance for your business.",
      terms: ""
    }
  });

  const [selectedCustomer, setSelectedCustomer] = useState<RemoteSelectOption>();
  const [selectedProject, setSelectedProject] = useState<RemoteSelectOption>();
  const [selectedSalesperson, setSelectedSalesperson] = useState<RemoteSelectOption>();
  const [simplified, setSimplified] = useState(false);
  const [lines, setLines] = useState(() => [createQuotationLine()]);
  const [discount, setDiscount] = useState("0");
  const [discountType, setDiscountType] = useState<z.infer<typeof discountTypeSchema>>("PERCENT");
  const [shipping, setShipping] = useState("");
  const [adjustment, setAdjustment] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const showBreakdown = !simplified || showSummary;

  const items = lines.filter((l) => l.kind === "item");
  const subtotal = items.reduce((t, l) => t + num(l.quantity) * num(l.unit_price), 0);
  const taxTotal = items.reduce((t, l) => t + (num(l.quantity) * num(l.unit_price) * num(l.tax_rate)) / 100, 0);
  const discountAmount = discountType === "PERCENT" ? (subtotal * num(discount)) / 100 : num(discount);
  const grandTotal = subtotal - discountAmount + taxTotal + num(shipping) + num(adjustment);

  const clearError = (key: string) =>
    setErrors((cur) => {
      if (!(key in cur)) return cur;
      const { [key]: _removed, ...rest } = cur;
      return rest;
    });

  function updateLine(id: string, field: EditableLineField, value: string) {
    // Reject values the schema doesn't allow (e.g. an unknown tax rate).
    if (!lineInputSchema.shape[field].safeParse(value).success) return;
    const index = lines.findIndex((l) => l.id === id);
    clearError(`lines.${index}.${field}`);
    setLines((current) => current.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  }

  // Running subtotal for each "subtotal" row (sum of item rows since the previous subtotal)
  const sectionSubtotals: Record<string, number> = {};
  let running = 0;
  for (const row of lines) {
    if (row.kind === "item") running += num(row.quantity) * num(row.unit_price);
    else if (row.kind === "subtotal") {
      sectionSubtotals[row.id] = running;
      running = 0;
    }
  }

  function appendRow(kind: RowKind, count = 1) {
    setLines((cur) => [...cur, ...Array.from({ length: count }, () => createQuotationLine(kind))]);
  }

  function insertAfter(id: string, kind: RowKind, count = 1) {
    setLines((cur) => {
      const i = cur.findIndex((l) => l.id === id);
      const added = Array.from({ length: count }, () => createQuotationLine(kind));
      return [...cur.slice(0, i + 1), ...added, ...cur.slice(i + 1)];
    });
  }

  function cloneRow(id: string) {
    setLines((cur) => {
      const i = cur.findIndex((l) => l.id === id);
      return [...cur.slice(0, i + 1), { ...cur[i], id: crypto.randomUUID() }, ...cur.slice(i + 1)];
    });
  }

  function removeRow(id: string) {
    // Row indexes shift, so stale line errors would point at the wrong rows.
    setErrors((cur) => Object.fromEntries(Object.entries(cur).filter(([k]) => !k.startsWith("lines."))));
    setLines((cur) => cur.filter((l) => l.id !== id));
  }

  function submit(f: z.output<typeof formFieldsSchema>) {
    const found: FieldErrors = {};
    const customer = customerSchema.parse(selectedCustomer?.data ?? {});
    const customerId = selectedCustomer?.id ?? "";

    const payloadInput = {
      quotation_number: f.quote_number,
      salesperson_id: selectedSalesperson?.id,
      issue_date: f.quote_date ? `${f.quote_date}T00:00:00Z` : undefined,
      valid_until: f.expiry_date ? `${f.expiry_date}T00:00:00Z` : undefined,
      reference: f.reference,
      title: f.subject,
      discount_type: discountType,
      discount_value: num(discount),
      shipping_charges: num(shipping),
      adjustment: num(adjustment),
      notes: f.customer_notes,
      terms_and_conditions: f.terms,
      customer_id: customerId,
      first_name: customer.first_name,
      other_name: customer.other_name,
      email_address: customer.email_address,
      status: intent.current,
      phone_number: customer.phone_number,
      street_address: customer.street_address,
      city: customer.city,
      province: customer.province,
      postal_code: customer.postal_code,
      customer_details: customer,
      currency_code: "USD",
      subtotal,
      discount_total: discountAmount,
      tax_total: taxTotal,
      grand_total: grandTotal,
      lines: lines.map((line, index) => {
        const isItem = line.kind === "item";
        const quantity = isItem ? num(line.quantity) : 0;
        const unitPrice = isItem ? num(line.unit_price) : 0;
        const taxRate = isItem ? num(line.tax_rate) : 0;
        const lineSubtotal = line.kind === "subtotal" ? (sectionSubtotals[line.id] ?? 0) : quantity * unitPrice;
        const lineTax = (lineSubtotal * taxRate) / 100;
        return {
          kind: line.kind,
          line_number: index + 1,
          description: line.kind === "subtotal" ? "Subtotal" : line.description.trim(),
          item_code: "",
          unit_of_measure: "unit",
          quantity,
          unit_price: unitPrice,
          discount_type: "NONE" as const,
          discount_value: 0,
          discount_amount: 0,
          tax_rate: taxRate,
          tax_amount: lineTax,
          line_subtotal: lineSubtotal,
          line_total: lineSubtotal + lineTax
        };
      })
    };

    const result = quotationPayloadSchema.safeParse(payloadInput);
    if (!result.success) collectErrors(result.error.issues, found);

    // Map payload keys onto the field names used in the UI
    if (found.quotation_number && !found.quote_number) found.quote_number = found.quotation_number;
    if (found.issue_date && !found.quote_date) found.quote_date = found.issue_date;

    if (Object.keys(found).length > 0 || !result.success) {
      setErrors(found);
      notifyError(Object.values(found)[0] ?? "Check the quotation fields and try again.");
      return;
    }

    setErrors({});
    // result.data is the parsed output, so only schema-approved fields are sent.
    void saveQuotation(result.data as QuotationPayload);
  }

  async function saveQuotation(payload: QuotationPayload) {
    try {
      await createQuotation.mutateAsync(payload);
      notifySuccess("Quotation created");
      await navigate({ to: "/dashboard/quotations" });
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Quotation could not be created");
    }
  }

  const cancel = () => navigate({ to: "/dashboard/quotations" });

  // Projects data for customer-filtered project options
  const { data: projectsData, isLoading: projectsLoading } = useGetRequest<Project[]>(
    selectedCustomer ? `projects?customer_id=${encodeURIComponent(selectedCustomer.id)}&per_page=100` : "",
    `quotation-project-options-${selectedCustomer?.id ?? "none"}`,
    {
      enabled: !!selectedCustomer,
      queryKey: "projects"
    }
  );

  function selectProject(value: string) {
    if (value === "none") {
      setSelectedProject(undefined);
      return;
    }

    const project = (projectsData?.data ?? []).find((item) => item.id === value);
    if (!project) return;

    setSelectedProject({
      id: project.id,
      label: project.name,
      data: project as unknown as Record<string, unknown>
    });
  }

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(submit, () => notifyError("Check the quotation fields and try again."))}
        onChange={(e) => {
          const name = (e.target as unknown as HTMLInputElement).name;
          if (name) clearError(name);
        }}
        className="flex min-h-full flex-col bg-white">
        {/* Title bar */}
        <header className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-medium">New Quote</h1>
            <div className="border-l border-gray-300 pl-3">
              <label className="flex items-center gap-2 text-xs">
                Use Simplified View
                <Switch checked={simplified} onCheckedChange={setSimplified} />
              </label>
            </div>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Close" onClick={cancel}>
            <X className="text-destructive" aria-hidden="true" />
          </Button>
        </header>

        {/* Customer band */}
        <div className="space-y-4 bg-white px-5 py-6 xl:w-1/2">
          <Row label="Customer Name" required error={errors.customer_id}>
            <RemoteSearchSelect
              id="customer_id"
              endpoint="customers"
              queryKey="customers"

              optionLabelKey="first_name"
              getOptionLabel={(option) => {
                const name = [option.first_name, option.other_name].filter(Boolean).join(" ");
                const email = String(option.email_address ?? "");
                return email ? `${name} · ${email}` : name;
              }}
              value={selectedCustomer?.id}
              selectedOption={selectedCustomer}
              placeholder="Search customers by name or email"
              onValueChange={(_id, option) => {
                clearError("customer_id");
                setSelectedCustomer(option);
                setSelectedProject(undefined);
              }}
            />
            {selectedCustomer?.data && (
              <p className="text-muted-foreground text-xs">
                {[selectedCustomer.data.phone_number, selectedCustomer.data.street_address, selectedCustomer.data.city]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </Row>
        </div>

        <div className="max-w-240 space-y-6 px-5 py-6">
          {/* Quote meta */}
          <div className="space-y-4">
            <FormField<QuotationFormInput, "quote_number", QuotationFormOutput>
              control={form.control}
              name="quote_number"
              render={({ field }) => (
                <FormItem className="grid grid-cols-[160px_1fr] items-start gap-4 space-y-0">
                  <FormLabel className="pt-2.5 text-sm font-normal">Quote#*</FormLabel>
                  <div className="space-y-1">
                    <div className="relative max-w-md">
                      <FormControl>
                        <Input {...field} className="border-gray-300 pr-9 focus-visible:border-gray-300" />
                      </FormControl>
                      <Settings
                        className="text-primary absolute top-1/2 right-3 size-4 -translate-y-1/2"
                        aria-hidden="true"
                      />
                    </div>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />
            {!simplified && (
              <FormField<QuotationFormInput, "reference", QuotationFormOutput>
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-[160px_1fr] items-start gap-4 space-y-0">
                    <FormLabel className="pt-2.5 text-sm font-normal">Reference#</FormLabel>
                    <div className="space-y-1">
                      <FormControl>
                        <Input {...field} className="max-w-md border-gray-300 focus-visible:border-gray-300" />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <FormField<QuotationFormInput, "quote_date", QuotationFormOutput>
                control={form.control}
                name="quote_date"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormControl>
                      <DatePickerSimple
                        label="Quote Date*"
                        value={field.value}
                        onChange={field.onChange}
                        className="w-full"
                        aria-invalid={!!form.formState.errors.quote_date}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField<QuotationFormInput, "expiry_date", QuotationFormOutput>
                control={form.control}
                name="expiry_date"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormControl>
                      <DatePickerSimple
                        label="Expiry Date"
                        value={field.value}
                        onChange={field.onChange}
                        className="w-full"
                        aria-invalid={!!form.formState.errors.expiry_date}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {!simplified && (
            <>
              <div className="grid gap-4 border-t border-gray-300 pt-6 md:grid-cols-2">
                <Row label="Salesperson">
                  <RemoteSearchSelect
                    id="salesperson_id"
                    endpoint="users"
                    queryKey="users"

                    optionLabelKey="name"
                    getOptionLabel={(option) => {
                      const name = String(option.name ?? "");
                      const email = String(option.email ?? "");
                      return email ? `${name} · ${email}` : name;
                    }}
                    value={selectedSalesperson?.id}
                    selectedOption={selectedSalesperson}
                    placeholder="Search users by name or email"
                    onValueChange={(_id, option) => setSelectedSalesperson(option)}
                  />
                </Row>
                <Row
                  label="Project Name"
                  hint={
                    selectedCustomer
                      ? "Select a project for this customer."
                      : "Select a customer to associate a project."
                  }>
                  <Select
                    value={selectedProject?.id ?? "none"}
                    onValueChange={selectProject}
                    disabled={!selectedCustomer || projectsLoading}>
                    <SelectTrigger className="w-full max-w-md border-gray-300">
                      <SelectValue
                        placeholder={
                          !selectedCustomer
                            ? "Select a customer first"
                            : projectsLoading
                              ? "Loading projects..."
                              : "Select a project"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No project</SelectItem>
                      {(projectsData?.data ?? []).map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.number ? `${project.name} · ${project.number}` : project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Row>
              </div>

              <div className="border-t border-gray-300 pt-6">
                <FormField<QuotationFormInput, "subject", QuotationFormOutput>
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem className="grid grid-cols-[160px_1fr] items-start gap-4 space-y-0">
                      <FormLabel className="pt-2.5 text-sm font-normal">
                        Subject
                        <Info className="text-muted-foreground ml-1.5 inline size-3.5" aria-hidden="true" />
                      </FormLabel>
                      <div className="space-y-1">
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={2}
                            className="min-h-9 max-w-md border-gray-300 focus-visible:border-gray-300"
                            placeholder="Let your customer know what this Quote is for"
                          />
                        </FormControl>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </>
          )}

          {/* Item table */}
          <section className="space-y-3 border-t border-gray-300 pt-6">
            <div className="pr-20">
              <div className="rounded-md border border-gray-300">
                <div className="rounded-t-md border-b border-gray-300 bg-white px-4 py-3 text-sm font-semibold">
                  Item Table
                </div>
                <Table hideScrollbar overflowVisible className="min-w-180">
                  <TableHeader className="text-muted-foreground text-xs uppercase">
                    <TableRow className="border-b border-gray-300">
                      {itemTableColumns.map((column) => (
                        <TableHead key={column.id} scope="col" className={column.className}>
                          {column.label}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody className="[&_tr:nth-child(even)]:bg-white">
                    {lines.map((line, lineIndex) => {
                      const itemIndex = items.findIndex((i) => i.id === line.id);
                      const lineSubtotal = num(line.quantity) * num(line.unit_price);
                      const descError = errors[`lines.${lineIndex}.description`];
                      const qtyError = errors[`lines.${lineIndex}.quantity`];
                      const rowActions = [
                        { id: "clone", label: "Clone", onSelect: () => cloneRow(line.id) },
                        {
                          id: "insert-item",
                          label: "Insert New Row",
                          onSelect: () => insertAfter(line.id, "item"),
                          separatorBefore: true
                        },
                        {
                          id: "insert-items-bulk",
                          label: "Insert Items in Bulk",
                          onSelect: () => insertAfter(line.id, "item", 3)
                        },
                        {
                          id: "insert-header",
                          label: "Insert New Header",
                          onSelect: () => insertAfter(line.id, "header")
                        },
                        {
                          id: "insert-subtotal",
                          label: "Insert New Subtotal",
                          onSelect: () => insertAfter(line.id, "subtotal")
                        }
                      ];

                      const actions = (
                        <TableCell className="relative w-0 p-0">
                          <div className="absolute top-2.5 left-full ml-2 flex items-center gap-1.5">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <MoreHorizontal className="size-3" aria-label="add row" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="start" className="w-48">
                                {rowActions.map((action) => (
                                  <Fragment key={action.id}>
                                    {action.separatorBefore && <DropdownMenuSeparator />}
                                    <DropdownMenuItem onSelect={action.onSelect}>{action.label}</DropdownMenuItem>
                                  </Fragment>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                            <X
                              className="text-destructive size-3"
                              onClick={() => removeRow(line.id)}
                              aria-label="Remove row"
                            />
                          </div>
                        </TableCell>
                      );

                      if (line.kind === "header") {
                        return (
                          <TableRow key={line.id} className="border-b border-gray-300 bg-white">
                            <TableCell colSpan={5} className="p-0">
                              <Input
                                aria-label="Header text"
                                value={line.description}
                                onChange={(e) => updateLine(line.id, "description", e.target.value)}
                                placeholder="Header"
                                className="rounded-none border-0 bg-white font-semibold shadow-none focus-visible:ring-0 focus-visible:outline-none"
                              />
                            </TableCell>
                            {actions}
                          </TableRow>
                        );
                      }

                      if (line.kind === "subtotal") {
                        return (
                          <TableRow key={line.id} className="border-b border-gray-300 bg-white">
                            <TableCell
                              colSpan={4}
                              className="text-muted-foreground px-3 py-2.5 text-right text-xs font-medium uppercase">
                              Subtotal
                            </TableCell>
                            <TableCell className="border-l border-gray-300 px-3 py-2.5 text-right font-semibold tabular-nums">
                              {money(sectionSubtotals[line.id] ?? 0)}
                            </TableCell>
                            {actions}
                          </TableRow>
                        );
                      }

                      return (
                        <TableRow key={line.id} className="border-b border-gray-300 align-top last:border-b-0">
                          <TableCell className="relative p-0">
                            <Textarea
                              aria-label={`Item ${itemIndex + 1} description`}
                              aria-invalid={!!descError}
                              rows={2}
                              value={line.description}
                              onChange={(e) => updateLine(line.id, "description", e.target.value)}
                              placeholder="Type or click to select an item."
                              className="min-h-14 resize-none rounded-none border-0 pl-4 shadow-none focus-visible:ring-0 focus-visible:outline-none"
                            />
                            {descError && (
                              <p role="alert" className="text-destructive px-4 pb-1.5 text-xs">
                                {descError}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="border-l border-gray-300 p-0">
                            <Input
                              aria-label={`Item ${itemIndex + 1} quantity`}
                              aria-invalid={!!qtyError}
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={line.quantity}
                              onChange={(e) => updateLine(line.id, "quantity", e.target.value)}
                              className="rounded-none border-0 text-right shadow-none focus-visible:ring-0 focus-visible:outline-none"
                            />
                            {qtyError && (
                              <p role="alert" className="text-destructive px-2 pb-1.5 text-right text-xs">
                                Must be &gt; 0
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="border-l border-gray-300 p-0">
                            <Input
                              aria-label={`Item ${itemIndex + 1} rate`}
                              type="number"
                              min="0"
                              step="0.01"
                              value={line.unit_price}
                              onChange={(e) => updateLine(line.id, "unit_price", e.target.value)}
                              className="rounded-none border-0 text-right shadow-none focus-visible:ring-0 focus-visible:outline-none"
                            />
                          </TableCell>
                          <TableCell className="border-l border-gray-300 p-0">
                            <Select value={line.tax_rate} onValueChange={(v) => updateLine(line.id, "tax_rate", v)}>
                              <SelectTrigger
                                aria-label={`Item ${itemIndex + 1} tax`}
                                className="w-full rounded-none border-0 shadow-none focus-visible:ring-1">
                                <SelectValue placeholder="Select a Tax" />
                              </SelectTrigger>
                              <SelectContent>
                                {taxRateSchema.options.map((value) => (
                                  <SelectItem key={value} value={value}>
                                    {TAX_LABELS[value]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="border-l border-gray-300 px-3 py-2.5 text-right font-semibold tabular-nums">
                            {money(lineSubtotal)}
                          </TableCell>
                          {actions}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-[1fr_420px]">
              {/* Left: add buttons + notes */}
              <div className="flex flex-col justify-between gap-6">
                <div className="flex gap-3">
                  <div className="flex">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="rounded-r-none"
                      onClick={() => appendRow("item")}>
                      <CirclePlus className="text-primary" aria-hidden="true" />
                      Add New Row
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="secondary"
                          className="rounded-l-none border-l border-gray-300 bg-white"
                          aria-label="More row types">
                          <ChevronDown aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuItem onSelect={() => appendRow("header")}>Add New Header</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => appendRow("subtotal")}>Add New Subtotal</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <Button type="button" size="sm" variant="secondary" onClick={() => appendRow("item", 3)}>
                    <CirclePlus className="text-primary" aria-hidden="true" />
                    Add Items in Bulk
                  </Button>
                </div>
                <FormField<QuotationFormInput, "customer_notes", QuotationFormOutput>
                  control={form.control}
                  name="customer_notes"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-normal">Customer Notes</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={2} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Right: totals */}
              <dl className={`space-y-4 text-sm ${simplified ? "self-start" : "rounded-md bg-white p-4"}`}>
                {showBreakdown && (
                  <>
                    <div className="flex justify-between font-semibold">
                      <dt>Sub Total</dt>
                      <dd className="tabular-nums">{money(subtotal)}</dd>
                    </div>
                    <div className="space-y-1">
                      <div className="grid grid-cols-[1fr_120px_90px] items-center gap-3">
                        <dt>Discount</dt>
                        <dd className="flex">
                          <Input
                            aria-label="Discount"
                            aria-invalid={!!errors.discount_value}
                            type="number"
                            min="0"
                            value={discount}
                            onChange={(e) => {
                              clearError("discount_value");
                              setDiscount(e.target.value);
                            }}
                            className="rounded-r-none border-gray-300 text-right focus-visible:border-gray-300"
                          />
                          <Select
                            value={discountType}
                            onValueChange={(v) => {
                              clearError("discount_value");
                              setDiscountType(discountTypeSchema.parse(v));
                            }}>
                            <SelectTrigger
                              aria-label="Discount type"
                              className="w-16 rounded-l-none border-l-0 border-gray-300 px-2">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PERCENT">%</SelectItem>
                              <SelectItem value="AMOUNT">UGX</SelectItem>
                            </SelectContent>
                          </Select>
                        </dd>
                        <dd className="text-right tabular-nums">{money(discountAmount)}</dd>
                      </div>
                      {errors.discount_value && (
                        <p role="alert" className="text-destructive text-xs">
                          {errors.discount_value}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-[1fr_120px_90px] items-center gap-3">
                      <dt className="flex items-center gap-1.5">Shipping Charges</dt>
                      <dd className="flex items-center gap-1.5">
                        <Input
                          aria-label="Shipping charges"
                          aria-invalid={!!errors.shipping_charges}
                          type="number"
                          value={shipping}
                          onChange={(e) => {
                            clearError("shipping_charges");
                            setShipping(e.target.value);
                          }}
                          className="border-gray-300 text-right focus-visible:border-gray-300"
                        />
                        <HelpCircle className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                      </dd>
                      <dd className="text-right tabular-nums">{money(num(shipping))}</dd>
                    </div>
                    <div className="grid grid-cols-[1fr_120px_90px] items-center gap-3">
                      <dt>
                        <span className="rounded border border-dashed border-gray-300 px-2 py-1">Adjustment</span>
                      </dt>
                      <dd className="flex items-center gap-1.5">
                        <Input
                          aria-label="Adjustment"
                          type="number"
                          value={adjustment}
                          onChange={(e) => setAdjustment(e.target.value)}
                          className="border-gray-300 text-right focus-visible:border-gray-300"
                        />
                        <HelpCircle className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                      </dd>
                      <dd className="text-right tabular-nums">{money(num(adjustment))}</dd>
                    </div>
                  </>
                )}
                <div
                  className={
                    simplified
                      ? "text-muted-foreground flex items-center justify-between border-b border-gray-300 pb-3 text-base font-semibold"
                      : "flex items-center justify-between border-t border-gray-300 pt-4 text-base font-semibold"
                  }>
                  <dt>Total ( UGX )</dt>
                  <dd className="tabular-nums">{money(grandTotal)}</dd>
                </div>
                {errors.grand_total && (
                  <p role="alert" className="text-destructive text-xs">
                    {errors.grand_total}
                  </p>
                )}
                {simplified && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setShowSummary((v) => !v)}
                      aria-expanded={showSummary}
                      className="text-primary flex items-center gap-1 text-xs">
                      {showSummary ? "Hide Total Summary" : "Show Total Summary"}
                      <ChevronDown
                        className={`size-4 transition-transform ${showSummary ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                )}
              </dl>
            </div>
          </section>
        </div>

        {/* Terms + attachments (full view only) */}
        {!simplified ? (
          <div className="grid gap-6 border-t border-gray-300 bg-white px-5 py-5 md:grid-cols-[1fr_320px]">
            <FormField<QuotationFormInput, "terms", QuotationFormOutput>
              control={form.control}
              name="terms"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-sm font-normal">Terms &amp; Conditions</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      className="border-gray-300 bg-white focus-visible:border-gray-300"
                      placeholder="Enter the terms and conditions of your business to be displayed in your transaction"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ) : (
          <div className="px-5 pb-6">
            {showTerms ? (
              <div className="max-w-2xl">
                <FormField<QuotationFormInput, "terms", QuotationFormOutput>
                  control={form.control}
                  name="terms"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-normal">Terms &amp; Conditions</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={4}
                          className="border-gray-300 focus-visible:border-gray-300"
                          placeholder="Enter the terms and conditions of your business to be displayed in your transaction"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ) : (
              <Button type="button" size="sm" variant="secondary" onClick={() => setShowTerms(true)}>
                <CirclePlus className="text-primary" aria-hidden="true" />
                Add Terms and conditions
              </Button>
            )}
          </div>
        )}

        {/* Sticky action bar */}
        <footer className="sticky bottom-0 flex gap-2 border-t border-gray-300 bg-white px-5 py-3">
          <Button
            type="submit"
            variant="outline"
            disabled={createQuotation.isPending}
            onClick={() => (intent.current = intentSchema.parse("DRAFT"))}>
            Save as Draft
          </Button>
          <Button
            type="submit"
            disabled={createQuotation.isPending}
            onClick={() => (intent.current = intentSchema.parse("SENT"))}>
            {createQuotation.isPending ? "Saving..." : "Save and Send"}
          </Button>
          <Button type="button" variant="destructive" onClick={cancel}>
            Cancel
          </Button>
        </footer>
      </form>
    </Form>
  );
}
