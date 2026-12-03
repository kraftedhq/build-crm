import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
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
import usePostRequest from "@/hooks/use-post-request";
import { materialPriceSchema } from "@/lib/form-schemas";
import { getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";

export function MaterialPriceCreateSheet() {
  const [open, setOpen] = useState(false);
  const createMaterial = usePostRequest({ url: "material-prices", queryKey: "material-prices" });

  const form = useForm<z.input<typeof materialPriceSchema>, unknown, z.output<typeof materialPriceSchema>>({
    resolver: zodResolver(materialPriceSchema),
    defaultValues: { name: "", unit_cost: 0 }
  });

  async function submit(values: z.output<typeof materialPriceSchema>) {
    if (form.formState.isSubmitting) return;
    try {
      await createMaterial.mutateAsync(values);
      notifySuccess("Material price created");
      form.reset({ name: "", unit_cost: 0 });
      setOpen(false);
    } catch {
      notifyError("Material price could not be created");
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Plus aria-hidden="true" />
          Add material
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Create material price</SheetTitle>
          <SheetDescription>Set a material name and unit cost using the configured currency.</SheetDescription>
        </SheetHeader>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={form.handleSubmit(submit)}>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="material-name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input id="material-name" {...form.register("name")} required maxLength={100} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="material-unit-cost">
                Unit cost ({getCurrencySymbol()}) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="material-unit-cost"
                {...form.register("unit_cost", { valueAsNumber: true })}
                type="number"
                min="0"
                required
                defaultValue={0}
              />
            </div>
          </div>

          <SheetFooter>
            <Button type="submit" disabled={form.formState.isSubmitting || createMaterial.isPending}>
              {form.formState.isSubmitting || createMaterial.isPending ? "Creating..." : "Create material"}
            </Button>
            <SheetClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </SheetClose>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
