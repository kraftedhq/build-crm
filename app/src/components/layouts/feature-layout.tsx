import type { ReactNode } from "react";
import {
  ArrowLeftRightIcon,
  Briefcase01Icon,
  Building02Icon,
  ClipboardListIcon,
  Coins01Icon,
  DeliveryTruck01Icon,
  Factory01Icon,
  FileStackIcon,
  GavelIcon,
  MoneyBag02Icon,
  Package02Icon,
  PackageReceiveIcon,
  ReceiptTextIcon,
  ShoppingCart01Icon,
  User02Icon,
  UserMultiple03Icon,
  UserShield01Icon,
  Wrench01Icon
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

const featureIcons = {
  activities: Wrench01Icon,
  allocation: PackageReceiveIcon,
  bidding: GavelIcon,
  projects: Briefcase01Icon,
  customers: UserMultiple03Icon,
  departments: Building02Icon,
  inventory: Package02Icon,
  materials: Coins01Icon,
  payroll: MoneyBag02Icon,
  personnel: User02Icon,
  procurement: DeliveryTruck01Icon,
  purchasing: ShoppingCart01Icon,
  quotations: ReceiptTextIcon,
  requisitions: ClipboardListIcon,
  stock: ArrowLeftRightIcon,
  contracts: FileStackIcon,
  suppliers: Building02Icon,
  users: UserShield01Icon,
  warehouses: Factory01Icon
};

type FeatureIcon = keyof typeof featureIcons;

interface FeatureLayoutProps {
  title: ReactNode;
  icon: FeatureIcon;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function FeatureLayout({ title, icon, description, action, className, children }: FeatureLayoutProps) {
  const Icon = featureIcons[icon];

  return (
    <section className={className ?? "space-y-5"}>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-lg leading-tight font-semibold">
            <HugeiconsIcon icon={Icon} size={16} className="shrink-0" aria-hidden="true" />
            {title}
          </h1>
          {description ? <p className="text-muted-foreground mt-1 text-sm leading-5">{description}</p> : null}
        </div>
        {action ? <div className="flex flex-wrap items-center justify-end gap-2">{action}</div> : null}
      </header>

      {children}
    </section>
  );
}
