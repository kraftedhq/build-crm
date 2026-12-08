import { useState } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import useGetRequest from "@/hooks/use-get-request";
import { formatCurrency, formatTimestamp } from "@/lib/utils";
import type { MaterialPrice } from "@/types";

interface MaterialPriceDetailsSheetProps {
  number: string;
  name: string;
}

export function MaterialPriceDetailsSheet({ number, name }: MaterialPriceDetailsSheetProps) {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError } = useGetRequest<MaterialPrice>(
    open ? `material-prices/${number}` : "",
    `material-price-${number}`,
    { number, enabled: open }
  );
  const material = data?.data;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="icon-sm" variant="ghost" aria-label={`View ${name}`}>
          <Eye aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Material price details</SheetTitle>
          <SheetDescription>View the selected material and unit cost.</SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <p className="text-muted-foreground p-4 text-sm">Loading material price...</p>
        ) : isError || !material ? (
          <p className="text-destructive p-4 text-sm">Could not load this material price.</p>
        ) : (
          <dl className="grid flex-1 gap-5 p-4">
            <div>
              <dt className="text-muted-foreground text-sm">Name</dt>
              <dd className="mt-1 text-sm font-medium">{material.name}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">Unit cost</dt>
              <dd className="mt-1 text-sm font-medium">{formatCurrency(material.unit_cost)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">Created at</dt>
              <dd className="mt-1 text-sm font-medium">{formatTimestamp(material.created_at)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-sm">Updated at</dt>
              <dd className="mt-1 text-sm font-medium">{formatTimestamp(material.updated_at)}</dd>
            </div>
          </dl>
        )}
      </SheetContent>
    </Sheet>
  );
}
