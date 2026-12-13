import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { type Resolver, useForm } from "react-hook-form";
import { z } from "zod";
import { FeatureLayout } from "@/components/layouts/feature-layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { notifyError, notifySuccess } from "@/lib/utils";
import { getApi, patchApi, postApi, toApiError } from "@/services/api-service";

export interface ProcurementConfig {
  key: string;
  singular: string;
  title: string;
  description: string;
  endpoint: string;
  queryKey: string;
  statuses: readonly string[];
  fields: Array<{ name: string; label: string; type?: string; required?: boolean; textarea?: boolean }>;
}

type Row = Record<string, unknown> & { id: string; number?: string; title?: string; status?: string };

function createProcurementSchema(config: ProcurementConfig) {
  const shape: Record<string, z.ZodType> = {};

  config.fields.forEach((field) => {
    let fieldSchema: z.ZodType<string>;

    if (field.type === "number") {
      fieldSchema = z
        .string()
        .trim()
        .refine(
          (value) => {
            if (!value) return !field.required;
            return Number.isFinite(Number(value));
          },
          field.required
            ? `${field.label} is required and must be a valid number.`
            : `${field.label} must be a valid number.`
        );
    } else {
      fieldSchema = field.required ? z.string().trim().min(1, `${field.label} is required.`) : z.string().trim();
    }

    shape[field.name] = fieldSchema;
  });

  const statuses = config.statuses as [string, ...string[]];
  shape.status = z.enum(statuses);
  shape.currency_code = z.string().trim().optional().or(z.literal(""));

  return z.object(shape);
}

export function ProcurementForm({ config }: { config: ProcurementConfig }) {
  const { id } = useParams({ strict: false });
  const isEditing = typeof id === "string";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const detail = useQuery({
    enabled: isEditing,
    queryKey: [config.key, id],
    queryFn: async () => {
      const response = await getApi<Record<string, unknown>>(`v1/${config.endpoint}/${id}`);
      const record = response.data as Record<string, unknown>;
      return (record[config.singular.replace(" ", "_")] as Row) ?? (record[config.queryKey.slice(0, -1)] as Row);
    }
  });
  const createMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => postApi(`v1/${config.endpoint}`, body),
    onSuccess: () => queryClient.invalidateQueries()
  });
  const updateMutation = useMutation({
    mutationFn: async (body: Record<string, unknown>) => patchApi(`v1/${config.endpoint}/${id}`, body),
    onSuccess: () => queryClient.invalidateQueries()
  });

  const procurementSchema = createProcurementSchema(config);
  const defaultValues: Record<string, string> = { status: "DRAFT", currency_code: "USD" };
  config.fields.forEach((field) => {
    defaultValues[field.name] = field.name === "currency_code" ? "USD" : "";
  });

  const form = useForm<Record<string, string>>({
    resolver: zodResolver(procurementSchema) as Resolver<Record<string, string>, unknown, Record<string, string>>,
    defaultValues
  });

  useEffect(() => {
    if (!detail.data) return;

    const values: Record<string, string> = {
      status: String(detail.data.status ?? "DRAFT"),
      currency_code: String(detail.data.currency_code ?? "USD")
    };

    config.fields.forEach((field) => {
      const value = detail.data?.[field.name];
      values[field.name] = value === null || value === undefined ? "" : String(value);
    });

    form.reset(values);
  }, [config.fields, detail.data, form]);

  async function submit(values: Record<string, string>) {
    const body: Record<string, unknown> = {};

    config.fields.forEach((field) => {
      const value = String(values[field.name] ?? "").trim();
      if (field.type === "number") {
        if (value !== "") body[field.name] = Number(value);
      } else if (value !== "") {
        body[field.name] = value;
      }
    });

    body.status = values.status;
    body.currency_code = values.currency_code?.trim() || "USD";

    try {
      if (isEditing) await updateMutation.mutateAsync(body);
      else await createMutation.mutateAsync(body);
      notifySuccess(`${config.singular} ${isEditing ? "updated" : "created"}`);
      await navigate({ to: `/dashboard/${config.endpoint}` as never });
    } catch (error) {
      notifyError(toApiError(error, `${config.singular} could not be saved`).message);
    }
  }

  if (isEditing && detail.isLoading)
    return <p className="text-muted-foreground text-sm">Loading {config.singular}...</p>;
  if (isEditing && detail.isError)
    return <p className="text-destructive text-sm">Could not load this {config.singular}.</p>;

  return (
    <FeatureLayout
      icon="procurement"
      title={isEditing ? `Edit ${config.singular}` : `Create ${config.singular}`}
      description={config.description}
      className="max-w-4xl space-y-5">
      <Form {...form}>
        <form
          key={isEditing ? id : "new"}
          noValidate
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={form.handleSubmit(submit)}>
          {config.fields.map((field) => (
            <FormField<Record<string, string>, string, Record<string, string>>
              key={field.name}
              control={form.control}
              name={field.name}
              render={({ field: formField }) => (
                <FormItem className={field.textarea ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
                  <FormLabel>
                    {field.label}
                    {field.required && <span className="text-destructive"> *</span>}
                  </FormLabel>
                  <FormControl>
                    {field.textarea ? (
                      <Textarea {...formField} />
                    ) : (
                      <Input
                        {...formField}
                        type={
                          field.type === "datetime-local" || field.type === "date" ? field.type : (field.type ?? "text")
                        }
                      />
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          ))}

          <FormField<Record<string, string>, string, Record<string, string>>
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="space-y-1.5">
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {config.statuses.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item.replaceAll("_", " ").toUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-2 sm:col-span-2">
            <Button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending || form.formState.isSubmitting}>
              {isEditing ? "Save changes" : `Create ${config.singular}`}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void navigate({ to: `/dashboard/${config.endpoint}` as never })}>
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </FeatureLayout>
  );
}
