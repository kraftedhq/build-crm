import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@/components/ui/sheet";
import useGetRequest from "@/hooks/use-get-request";
import usePatchRequest from "@/hooks/use-patch-request";
import { materialPriceSchema } from "@/lib/form-schemas";
import { getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";
import type { MaterialPrice, MaterialPricePayload } from "@/types";

interface MaterialPriceEditSheetProps {
  number: string;
  name?: string;
  iconOnly?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function MaterialPriceEditSheet({
  number,
  name,
  iconOnly = false,
  open: controlledOpen,
  onOpenChange
}: MaterialPriceEditSheetProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;
  const { data, isLoading, isError } = useGetRequest<MaterialPrice>(
    open ? `material-prices/${number}` : "",
    `material-price-${number}`,
    { number, enabled: open }
  );
  const updateMaterial = usePatchRequest<MaterialPricePayload>({
    url: `material-prices/${number}`,
    queryKey: "material-prices"
  });
  const material = data?.data;

  const form = useForm<z.input<typeof materialPriceSchema>, unknown, z.output<typeof materialPriceSchema>>({
    resolver: zodResolver(materialPriceSchema),
    defaultValues: { name: "", unit_cost: 0 }
  });

  useEffect(() => {
    if (material) form.reset({ name: material.name, unit_cost: material.unit_cost });
  }, [material, form]);

  async function submit(values: z.output<typeof materialPriceSchema>) {
    try {
      await updateMaterial.mutateAsync(values);
      notifySuccess("Material price updated");
      setOpen(false);
    } catch {
      notifyError("Material price could not be updated");
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        {iconOnly ? (
          <Button size="icon-sm" variant="ghost" aria-label={`Edit ${name || "material"}`}>
            <Pencil aria-hidden="true" />
          </Button>
        ) : (
          <Button variant="outline">Edit material</Button>
        )}
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Edit material price</SheetTitle>
          <SheetDescription>Update the material name and unit cost.</SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <p className="text-muted-foreground p-4 text-sm">Loading material price...</p>
        ) : isError || !material ? (
          <p className="text-destructive p-4 text-sm">Could not load this material price.</p>
        ) : (
          <form className="flex min-h-0 flex-1 flex-col" onSubmit={form.handleSubmit(submit)}>
            <div className="flex flex-1 flex-col gap-4 p-4">
              <div className="space-y-1.5">
                <Label htmlFor={`material-edit-name-${number}`}>
                  Name <span className="text-destructive">*</span>
                </Label>
                <Input id={`material-edit-name-${number}`} {...form.register("name")} required maxLength={100} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={`material-edit-unit-cost-${number}`}>
                  Unit cost ({getCurrencySymbol()}) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id={`material-edit-unit-cost-${number}`}
                  {...form.register("unit_cost", { valueAsNumber: true })}
                  type="number"
                  min="0"
                  step="any"
                  required
                />
              </div>
            </div>

            <SheetFooter>
              <Button type="submit" disabled={updateMaterial.isPending}>
                {updateMaterial.isPending ? "Saving..." : "Save changes"}
              </Button>
              <SheetClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </SheetClose>
            </SheetFooter>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
