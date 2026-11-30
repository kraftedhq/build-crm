import { type SubmitEvent, useRef, useState } from "react";
import { Plus } from "lucide-react";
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
import { getCurrencySymbol, notifyError, notifySuccess } from "@/lib/utils";

export function MaterialPriceCreateSheet() {
  const [open, setOpen] = useState(false);
  const submittedRef = useRef(false);
  const createMaterial = usePostRequest({ url: "material-prices", queryKey: "material-prices" });

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittedRef.current) return;
    submittedRef.current = true;
    const formData = new FormData(event.currentTarget);

    try {
      await createMaterial.mutateAsync({
        name: String(formData.get("name") ?? "").trim(),
        unit_cost: Number(formData.get("unit_cost"))
      });
      notifySuccess("Material price created");
      event.currentTarget.reset();
      submittedRef.current = false;
      setOpen(false);
    } catch {
      submittedRef.current = false;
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

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="material-name">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input id="material-name" name="name" required maxLength={100} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="material-unit-cost">
                Unit cost ({getCurrencySymbol()}) <span className="text-destructive">*</span>
              </Label>
              <Input id="material-unit-cost" name="unit_cost" type="number" min="0" required defaultValue="0" />
            </div>
          </div>

          <SheetFooter>
            <Button type="submit" disabled={createMaterial.isPending}>
              {createMaterial.isPending ? "Creating..." : "Create material"}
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
