import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import usePostRequest from "@/hooks/use-post-request";
import { materialPriceSchema } from "@/lib/form-schemas";
import { getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";
import type { MaterialPrice, MaterialPricePayload } from "@/types";

export function MaterialPriceFormPage({ number }: { number?: string }) {
  const isEditing = Boolean(number);
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetRequest<MaterialPrice>(
    number ? `material-prices/${number}` : "",
    `material-price-${number}`,
    { number, enabled: isEditing }
  );
  const createMaterial = usePostRequest({ url: "material-prices", queryKey: "material-prices" });
  const updateMaterial = usePatchRequest<MaterialPricePayload>({
    url: `material-prices/${number}`,
    queryKey: "material-prices"
  });

  const form = useForm<z.infer<typeof materialPriceSchema>>({
    resolver: zodResolver(materialPriceSchema),
    defaultValues: {
      name: data?.data?.name ?? "",
      unit_cost: data?.data?.unit_cost ?? 0
    }
  });

  useEffect(() => {
    if (data?.data) {
      form.reset(data.data);
    }
  }, [data, form]);

  async function submit(values: z.infer<typeof materialPriceSchema>) {
    try {
      if (number) {
        await updateMaterial.mutateAsync(values);
        notifySuccess("Material price updated");
      } else {
        await createMaterial.mutateAsync(values);
        notifySuccess("Material price created");
      }
      await navigate({ to: "/dashboard/material-prices" });
    } catch {
      notifyError(`Material price could not be ${isEditing ? "updated" : "created"}`);
    }
  }

  if (isEditing && isLoading) return <p className="text-muted-foreground text-sm">Loading material price...</p>;
  if (isEditing && (isError || !data?.data))
    return <p className="text-destructive text-sm">Could not load this material price.</p>;

  return (
    <section className="max-w-3xl space-y-5">
      <header>
        <h1 className="text-xl font-semibold">{isEditing ? "Edit material price" : "Create material price"}</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Set a material name and unit cost using the configured currency.
        </p>
      </header>
      <form key={number ?? "new-material"} className="space-y-6" onSubmit={form.handleSubmit(submit)}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              {...form.register("name")}
              required
              maxLength={100}
              defaultValue={data?.data?.name ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="unit_cost">Unit cost ({getCurrencySymbol()})</Label>
            <Input
              id="unit_cost"
              {...form.register("unit_cost", { valueAsNumber: true })}
              type="number"
              min="0"
              step="any"
              required
              defaultValue={data?.data?.unit_cost ?? 0}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="submit" disabled={createMaterial.isPending || updateMaterial.isPending}>
            {isEditing ? "Save changes" : "Create material"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/dashboard/material-prices" })}>
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}

export function MaterialPriceEditPage() {
  const { id } = useParams({ from: "/dashboard/material-prices/edit/$id" });
  return <MaterialPriceFormPage number={id} />;
}
