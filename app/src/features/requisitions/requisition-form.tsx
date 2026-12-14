import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ChevronDown, CirclePlus, MoreHorizontal, X } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { requisitionSchema } from "@/lib/form-schemas";
import { notifyError, notifySuccess } from "@/lib/utils";
import type { Department, Personnel, Requisition, RequisitionPayload } from "@/types";

const UNASSIGNED_APPROVER = "none";
const TAX_LABELS = { "0": "No tax (0%)", "18": "VAT (18%)" } as const;

type RequisitionFormInput = z.input<typeof requisitionSchema>;
type RequisitionFormOutput = z.output<typeof requisitionSchema>;
type RequisitionRowKind = "item" | "header" | "subtotal";

function createRequisitionRow(kind: RequisitionRowKind = "item") {
  return {
    kind,
    description: "",
    quantity: "1",
    unit_price: "0",
    tax_rate: "0" as const,
    unit_of_measure: "unit"
  };
}

function money(value: number) {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function RequisitionFormPage({ id }: { id?: string }) {
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { userNumber } = useAuth();
  const { data, isLoading, isError } = useGetRequest<Requisition>(id ? `requisitions/${id}` : "", `requisition-${id}`, {
    id,
    enabled: editing,
    queryKey: "requisition"
  });
  const { data: projectsData } = useGetRequest<Array<{ id: string; name: string }>>("projects", "projects", {
    queryKey: "projects"
  });
  const {
    data: departmentData,
    isLoading: departmentsLoading,
    isError: departmentsError
  } = useGetRequest<Department[]>("departments?per_page=100", "requisition-departments", {
    queryKey: "departments"
  });
  const {
    data: personnelData,
    isLoading: personnelLoading,
    isError: personnelError
  } = useGetRequest<Personnel[]>("personnel?per_page=100", "requisition-personnel-options", {
    queryKey: "personnel"
  });
  const departments = departmentData?.data ?? [];
  const personnel = personnelData?.data ?? [];
  const create = usePostRequest({ url: "requisitions", queryKey: "requisitions" });
  const update = usePatchRequest<RequisitionPayload>({ url: `requisitions/${id}`, queryKey: "requisitions" });
  const item = data?.data;

  const form = useForm<RequisitionFormInput, unknown, RequisitionFormOutput>({
    resolver: zodResolver(requisitionSchema),
    defaultValues: {
      id: "",
      project_id: "",
      title: "",
      description: "",
      status: "DRAFT",
      approved_by: "",
      department: "",
      required_date: "",
      submitted_at: "",
      approved_at: "",
      notes: "",
      items: [createRequisitionRow()]
    }
  });
  const itemFields = useFieldArray({ control: form.control, name: "items", keyName: "fieldId" });
  const itemValues = useWatch({ control: form.control, name: "items" }) ?? [];
  const itemRows = itemValues.filter((row) => row.kind === "item");
  const subtotal = itemRows.reduce((total, row) => total + Number(row.quantity || 0) * Number(row.unit_price || 0), 0);
  const taxTotal = itemRows.reduce(
    (total, row) => total + (Number(row.quantity || 0) * Number(row.unit_price || 0) * Number(row.tax_rate || 0)) / 100,
    0
  );
  const grandTotal = subtotal + taxTotal;

  const sectionSubtotals: Record<number, number> = {};
  let runningSubtotal = 0;
  itemValues.forEach((row, index) => {
    if (row.kind === "item") runningSubtotal += Number(row.quantity || 0) * Number(row.unit_price || 0);
    if (row.kind === "subtotal") {
      sectionSubtotals[index] = runningSubtotal;
      runningSubtotal = 0;
    }
  });

  function appendRows(kind: RequisitionRowKind, count = 1) {
    itemFields.append(Array.from({ length: count }, () => createRequisitionRow(kind)));
  }

  function insertRowsAfter(index: number, kind: RequisitionRowKind, count = 1) {
    itemFields.insert(index + 1, createRequisitionRow(kind));
    if (count > 1) {
      itemFields.insert(
        index + 2,
        Array.from({ length: count - 1 }, () => createRequisitionRow(kind))
      );
    }
  }

  useEffect(() => {
    if (item) {
      form.reset({
        id: item.id,
        project_id: item.project_id ?? "",
        title: item.title,
        description: item.description,
        status: item.status,
        approved_by: item.approved_by ?? "",
        department: item.department ?? "",
        required_date: item.required_date ?? "",
        submitted_at: item.submitted_at ?? "",
        approved_at: item.approved_at ?? "",
        notes: item.notes ?? "",
        items: item.items?.length
          ? item.items.map((row) => ({
              kind: row.kind,
              description: row.description,
              quantity: String(row.quantity),
              unit_price: String(row.unit_price),
              tax_rate: String(row.tax_rate) as "0" | "18",
              unit_of_measure: row.unit_of_measure
            }))
          : [createRequisitionRow()]
      });
    }
  }, [editing, form, item, userNumber]);

  async function submit(payload: RequisitionFormOutput) {
    const requisitionPayload: RequisitionPayload = {
      ...payload,
      id: editing ? (item?.id ?? id ?? "") : payload.id
    };

    try {
      if (id) await update.mutateAsync(requisitionPayload);
      else await create.mutateAsync(requisitionPayload);
      notifySuccess(`Requisition ${editing ? "updated" : "created"}`);
      if (editing) {
        await navigate({
          to: "/dashboard/requisitions/$id",
          params: { id: item?.id ?? id ?? "" }
        });
      } else {
        form.reset();
      }
    } catch (error) {
      notifyError(error instanceof Error ? error.message : "Requisition could not be saved");
    }
  }

  if (editing && isLoading) return <p className="text-muted-foreground text-sm">Loading requisition...</p>;
  if (editing && (isError || !item))
    return <p className="text-destructive text-sm">Could not load this requisition.</p>;

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(submit)}
        className="flex min-h-full flex-col bg-white"
        aria-label={editing ? "Edit requisition" : "Create requisition"}>
        <header className="flex items-center justify-between px-5 py-4">
          <div>
            <h1 className="text-xl font-medium">{editing ? "Edit Requisition" : "New Requisition"}</h1>
            <p className="text-muted-foreground mt-1 text-sm">Request materials, services and approvals</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close"
            onClick={() => void navigate({ to: "/dashboard/requisitions" })}>
            <X className="text-destructive" aria-hidden="true" />
          </Button>
        </header>

        <div className="max-w-240 space-y-6 px-5 py-6">
          <section className="space-y-4" aria-label="Requisition details">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="grid grid-cols-1 items-start gap-2 space-y-0 sm:grid-cols-[160px_1fr] sm:gap-4">
                  <FormLabel className="pt-2.5 text-sm font-normal">Title*</FormLabel>
                  <div className="max-w-md space-y-1">
                    <FormControl>
                      <Input {...field} className="border-gray-300 focus-visible:border-gray-300" />
                    </FormControl>
                    <FormMessage />
                  </div>
                </FormItem>
              )}
            />

            <div className="grid gap-4 border-t border-gray-300 pt-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="project_id"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-1 items-start gap-2 space-y-0 sm:grid-cols-[160px_1fr] sm:gap-4 md:block md:space-y-1.5">
                    <FormLabel className="pt-2.5 text-sm font-normal md:pt-0">Project</FormLabel>
                    <div className="space-y-1">
                      <FormControl>
                        <Select
                          value={field.value || "none"}
                          onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                          <SelectTrigger className="w-full max-w-md border-gray-300">
                            <SelectValue placeholder="Choose a project" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">No project</SelectItem>
                            {(projectsData?.data ?? []).map((project) => (
                              <SelectItem key={project.id} value={project.id}>
                                {project.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="required_date"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormControl>
                      <DatePickerSimple
                        label="Required date"
                        value={field.value}
                        onChange={field.onChange}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 border-t border-gray-300 pt-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-sm font-normal">Department</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value || "none"}
                        onValueChange={(value) => field.onChange(value === "none" ? "" : value)}>
                        <SelectTrigger className="w-full max-w-md border-gray-300">
                          <SelectValue placeholder="Choose a department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No department</SelectItem>
                          {!departmentsLoading &&
                            !departmentsError &&
                            departments.map((department) => (
                              <SelectItem key={department.id} value={department.name}>
                                {department.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                    {departmentsLoading && <p className="text-muted-foreground text-xs">Loading departments...</p>}
                    {departmentsError && <p className="text-destructive text-xs">Could not load departments.</p>}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="approved_by"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel className="text-sm font-normal">Approver</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value || UNASSIGNED_APPROVER}
                        onValueChange={(value) => field.onChange(value === UNASSIGNED_APPROVER ? "" : value)}>
                        <SelectTrigger className="w-full max-w-md border-gray-300">
                          <SelectValue placeholder="Choose an approver" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={UNASSIGNED_APPROVER}>Unassigned</SelectItem>
                          {!personnelLoading &&
                            !personnelError &&
                            personnel.map((person) => (
                              <SelectItem key={person.id} value={person.id}>
                                {person.name}
                                {person.job_title ? ` · ${person.job_title}` : ""}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                    {personnelLoading && <p className="text-muted-foreground text-xs">Loading personnel...</p>}
                    {personnelError && <p className="text-destructive text-xs">Could not load personnel.</p>}
                  </FormItem>
                )}
              />

              {editing && (
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-sm font-normal">Status</FormLabel>
                      <FormControl>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="w-full max-w-md border-gray-300">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"].map((status) => (
                              <SelectItem key={status} value={status}>
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
          </section>

          <section className="space-y-3 border-t border-gray-300 pt-6" aria-label="Requested items">
            <div className="pr-20">
              <div className="rounded-md border border-gray-300">
                <div className="rounded-t-md border-b border-gray-300 bg-white px-4 py-3 text-sm font-semibold">
                  Item Table
                </div>
                <Table hideScrollbar overflowVisible className="min-w-220">
                  <TableHeader className="text-muted-foreground text-xs uppercase">
                    <TableRow className="border-b border-gray-300">
                      <TableHead className="px-3 py-2">Item details</TableHead>
                      <TableHead className="w-32 border-l border-gray-300 px-3 py-2 text-right">Quantity</TableHead>
                      <TableHead className="w-28 border-l border-gray-300 px-3 py-2">Unit</TableHead>
                      <TableHead className="w-36 border-l border-gray-300 px-3 py-2 text-right">Rate</TableHead>
                      <TableHead className="w-36 border-l border-gray-300 px-3 py-2">Tax</TableHead>
                      <TableHead className="w-36 border-l border-gray-300 px-3 py-2 text-right">Amount</TableHead>
                      <TableHead className="w-12 p-0">
                        <span className="sr-only">Row actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="[&_tr:nth-child(even)]:bg-white">
                    {itemFields.fields.map((field, index) => {
                      const row = itemValues[index] ?? field;
                      const descriptionError = form.formState.errors.items?.[index]?.description?.message;
                      const quantityError = form.formState.errors.items?.[index]?.quantity?.message;
                      const rateError = form.formState.errors.items?.[index]?.unit_price?.message;
                      const unitError = form.formState.errors.items?.[index]?.unit_of_measure?.message;
                      const amount = Number(row.quantity || 0) * Number(row.unit_price || 0);
                      const subtotalAmount = sectionSubtotals[index] ?? 0;
                      const actions = (
                        <TableCell className="relative w-0 p-0">
                          <div className="absolute top-2 left-1 flex items-center gap-1">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button type="button" variant="ghost" size="icon-sm" aria-label="Row actions">
                                  <MoreHorizontal aria-hidden="true" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="start" className="w-48">
                                <DropdownMenuItem
                                  onSelect={() =>
                                    itemFields.insert(index + 1, { ...form.getValues(`items.${index}`) })
                                  }>
                                  Clone
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onSelect={() => insertRowsAfter(index, "item")}>
                                  Insert New Row
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => insertRowsAfter(index, "item", 3)}>
                                  Insert Items in Bulk
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => insertRowsAfter(index, "header")}>
                                  Insert New Header
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => insertRowsAfter(index, "subtotal")}>
                                  Insert New Subtotal
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Remove row ${index + 1}`}
                              disabled={itemFields.fields.length === 1}
                              onClick={() => itemFields.remove(index)}>
                              <X className="text-destructive size-3" aria-hidden="true" />
                            </Button>
                          </div>
                        </TableCell>
                      );

                      if (row.kind === "header") {
                        return (
                          <TableRow key={field.fieldId} className="border-b border-gray-300 bg-white">
                            <TableCell colSpan={6} className="p-0">
                              <Input
                                aria-label="Header text"
                                aria-invalid={!!descriptionError}
                                {...form.register(`items.${index}.description`)}
                                placeholder="Header"
                                className="rounded-none border-0 font-semibold shadow-none focus-visible:ring-0 focus-visible:outline-none"
                              />
                            </TableCell>
                            {actions}
                          </TableRow>
                        );
                      }

                      if (row.kind === "subtotal") {
                        return (
                          <TableRow key={field.fieldId} className="border-b border-gray-300 bg-white">
                            <TableCell
                              colSpan={5}
                              className="text-muted-foreground px-3 py-2.5 text-right text-xs font-medium uppercase">
                              Subtotal
                            </TableCell>
                            <TableCell className="border-l border-gray-300 px-3 py-2.5 text-right font-semibold tabular-nums">
                              {money(subtotalAmount)}
                            </TableCell>
                            {actions}
                          </TableRow>
                        );
                      }

                      return (
                        <TableRow key={field.fieldId} className="border-b border-gray-300 align-top last:border-b-0">
                          <TableCell className="relative p-0">
                            <Textarea
                              aria-label={`Item ${index + 1} description`}
                              aria-invalid={!!descriptionError}
                              rows={2}
                              {...form.register(`items.${index}.description`)}
                              placeholder="Describe requested item"
                              className="min-h-14 resize-none rounded-none border-0 pl-4 shadow-none focus-visible:ring-0 focus-visible:outline-none"
                            />
                            {descriptionError && (
                              <p role="alert" className="text-destructive px-4 pb-1.5 text-xs">
                                {descriptionError}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="border-l border-gray-300 p-0">
                            <Input
                              aria-label={`Item ${index + 1} quantity`}
                              aria-invalid={!!quantityError}
                              type="number"
                              min="0.01"
                              step="0.01"
                              {...form.register(`items.${index}.quantity`)}
                              className="rounded-none border-0 text-right shadow-none focus-visible:ring-0 focus-visible:outline-none"
                            />
                            {quantityError && (
                              <p role="alert" className="text-destructive px-2 pb-1.5 text-right text-xs">
                                {quantityError}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="border-l border-gray-300 p-0">
                            <Input
                              aria-label={`Item ${index + 1} unit`}
                              aria-invalid={!!unitError}
                              {...form.register(`items.${index}.unit_of_measure`)}
                              className="rounded-none border-0 shadow-none focus-visible:ring-0 focus-visible:outline-none"
                            />
                            {unitError && (
                              <p role="alert" className="text-destructive px-2 pb-1.5 text-xs">
                                {unitError}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="border-l border-gray-300 p-0">
                            <Input
                              aria-label={`Item ${index + 1} rate`}
                              aria-invalid={!!rateError}
                              type="number"
                              min="0"
                              step="0.01"
                              {...form.register(`items.${index}.unit_price`)}
                              className="rounded-none border-0 text-right shadow-none focus-visible:ring-0 focus-visible:outline-none"
                            />
                            {rateError && (
                              <p role="alert" className="text-destructive px-2 pb-1.5 text-right text-xs">
                                {rateError}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="border-l border-gray-300 p-0">
                            <Select
                              value={row.tax_rate}
                              onValueChange={(value) =>
                                form.setValue(`items.${index}.tax_rate`, value as "0" | "18", {
                                  shouldDirty: true,
                                  shouldValidate: true
                                })
                              }>
                              <SelectTrigger
                                aria-label={`Item ${index + 1} tax`}
                                className="w-full rounded-none border-0">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {(["0", "18"] as const).map((value) => (
                                  <SelectItem key={value} value={value}>
                                    {TAX_LABELS[value]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="border-l border-gray-300 px-3 py-2.5 text-right font-semibold tabular-nums">
                            {money(amount * (1 + Number(row.tax_rate || 0) / 100))}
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
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="rounded-r-none"
                    onClick={() => appendRows("item")}>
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
                      <DropdownMenuItem onSelect={() => appendRows("header")}>Add New Header</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => appendRows("subtotal")}>Add New Subtotal</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <Button type="button" size="sm" variant="secondary" onClick={() => appendRows("item", 3)}>
                  <CirclePlus className="text-primary" aria-hidden="true" />
                  Add Items in Bulk
                </Button>
              </div>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt>Sub Total</dt>
                  <dd className="tabular-nums">{money(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Tax</dt>
                  <dd className="tabular-nums">{money(taxTotal)}</dd>
                </div>
                <div className="flex justify-between border-t border-gray-300 pt-3 text-base font-semibold">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{money(grandTotal)}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="space-y-4 border-t border-gray-300 pt-6" aria-label="Description and notes">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-sm font-normal">Description</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      className="border-gray-300 focus-visible:border-gray-300"
                      placeholder="Describe the materials or services needed"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel className="text-sm font-normal">Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      className="border-gray-300 focus-visible:border-gray-300"
                      placeholder="Add any additional notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </section>
        </div>

        <footer className="sticky bottom-0 flex gap-2 border-t border-gray-300 bg-white px-5 py-3">
          <Button type="submit" disabled={create.isPending || update.isPending}>
            {create.isPending || update.isPending ? "Saving..." : editing ? "Save changes" : "Create requisition"}
          </Button>
          <Button type="button" variant="outline" onClick={() => void navigate({ to: "/dashboard/requisitions" })}>
            Cancel
          </Button>
        </footer>
      </form>
    </Form>
  );
}

export function RequisitionEditPage() {
  const { id } = useParams({ from: "/dashboard/requisitions/edit/$id" });
  return <RequisitionFormPage id={id} />;
}
