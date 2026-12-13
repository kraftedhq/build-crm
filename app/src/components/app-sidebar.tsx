import { useState } from "react";
import {
  Archive01Icon,
  ArrowLeftRightIcon,
  Briefcase01Icon,
  Building02Icon,
  ChartBarIncreasingIcon,
  ClipboardListIcon,
  Coins01Icon,
  DeliveryTruck01Icon,
  Factory01Icon,
  FileStackIcon,
  GavelIcon,
  Home01Icon,
  IdentificationIcon,
  MoneyBag02Icon,
  Package02Icon,
  PackageReceiveIcon,
  ReceiptTextIcon,
  ShoppingCart01Icon,
  User02Icon,
  UserMinus01Icon,
  UserMultiple03Icon,
  UserShield01Icon,
  Wrench01Icon
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { configProperties } from "@/config";
import { getCookie } from "@/lib/auth-headers";

interface SidebarLink {
  to: string;
  label: string;
  icon: typeof Home01Icon;
  end?: boolean;
  allowedRoles?: readonly string[];
  children?: SidebarLink[];
}

interface SidebarSection {
  title: "OPERATIONS" | "SALES" | "PEOPLE" | "ADMINISTRATION";
  icon: typeof Home01Icon;
  links: SidebarLink[];
}

const sidebarSections: SidebarSection[] = [
  {
    title: "OPERATIONS",
    icon: Briefcase01Icon,
    links: [
      { to: "/dashboard/projects", label: "Projects", icon: Briefcase01Icon },
      { to: "/dashboard/bidding", label: "Bidding", icon: GavelIcon },
      { to: "/dashboard/contracts", label: "Contracts", icon: FileStackIcon },
      { to: "/dashboard/work-activities", label: "Work Activities", icon: Wrench01Icon },
      {
        to: "",
        label: "Procurement",
        icon: DeliveryTruck01Icon,
        children: [
          { to: "/dashboard/requisitions", label: "Requisitions", icon: ClipboardListIcon },
          { to: "/dashboard/purchase-orders", label: "Purchase Orders", icon: ShoppingCart01Icon },
          { to: "/dashboard/suppliers", label: "Suppliers", icon: Building02Icon }
        ]
      },
      {
        to: "",
        label: "Inventory",
        icon: Archive01Icon,
        children: [
          { to: "/dashboard/inventory/project-allocation", label: "Material Allocation", icon: PackageReceiveIcon },
          { to: "/dashboard/inventory/warehouse", label: "Inventory", icon: Package02Icon },
          { to: "/dashboard/inventory/warehouses", label: "Warehouses", icon: Factory01Icon },
          { to: "/dashboard/inventory/stock-movement", label: "Stock Movements", icon: ArrowLeftRightIcon }
        ]
      }
    ]
  },
  {
    title: "SALES",
    icon: ChartBarIncreasingIcon,
    links: [
      { to: "/dashboard/customers", label: "Customers", icon: UserMultiple03Icon },
      { to: "/dashboard/quotations", label: "Quotations", icon: ReceiptTextIcon },
      { to: "/dashboard/material-prices", label: "Material Prices", icon: Coins01Icon }
    ]
  },
  {
    title: "PEOPLE",
    icon: IdentificationIcon,
    links: [
      { to: "/dashboard/personnel", label: "Personnel", icon: User02Icon },
      { to: "/dashboard/departments", label: "Departments", icon: Building02Icon },
      { to: "/dashboard/payroll", label: "Payroll", icon: MoneyBag02Icon }
    ]
  },
  {
    title: "ADMINISTRATION",
    icon: UserMinus01Icon,
    links: [
      {
        to: "/dashboard/settings/users",
        label: "User Management",
        icon: UserShield01Icon,
        allowedRoles: [configProperties.roles.admin]
      }
    ]
  }
];

const AppSidebar = () => {
  const userRole = getCookie("userRole");
  const pathname = typeof window === "undefined" ? "" : window.location.pathname;

  const [openLink, setOpenLink] = useState<string | null>(() => {
    for (const section of sidebarSections) {
      const activeParent = section.links.find((link) =>
        link.children?.some((child) => pathname === child.to || pathname.startsWith(`${child.to}/`))
      );
      if (activeParent) return activeParent.label;
    }
    return null;
  });

  const isLinkAllowed = (link: SidebarLink) =>
    !link.allowedRoles || (userRole !== null && link.allowedRoles.includes(userRole));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-sidebar-border/70 h-16 shrink-0 flex-row items-center justify-between border-b px-3">
        <Link
          to="/dashboard"
          className="group flex min-w-0 items-center gap-3 group-data-[collapsible=icon]:hidden"
          aria-label={`${configProperties.appName} home`}>
          <img
            src={configProperties.logo.src}
            alt={configProperties.logo.alt}
            className="size-11 shrink-0 rounded-xl ring-1 ring-black/5"
          />
          <div className="min-w-0">
            <span className="text-foreground block truncate text-[17px] leading-5 font-bold tracking-tight">
              {configProperties.appName}
            </span>
            <span className="text-muted-foreground block truncate text-[12px] leading-5">
              {configProperties.version}
            </span>
          </div>
        </Link>
        <SidebarTrigger
          className="size-8 shrink-0 group-data-[collapsible=icon]:mx-auto"
          aria-label="Toggle sidebar width"
          title="Toggle sidebar width"
        />
      </SidebarHeader>

      <SidebarContent className="scrollbar-none px-2 py-3 [&::-webkit-scrollbar]:hidden">
        <SidebarGroup className="p-0 pb-2">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === "/dashboard"}
                  tooltip="Home"
                  className="text-sidebar-foreground/75 h-9 gap-3 rounded-lg px-3 text-sm font-medium data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700">
                  <Link to="/dashboard">
                    <HugeiconsIcon icon={Home01Icon} size={20} />
                    <span>Home</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {sidebarSections.map((section) => {
          const links = section.links.filter(isLinkAllowed);
          if (!links.length) return null;

          return (
            <SidebarGroup key={section.title} className="p-0 py-1.5">
              <SidebarGroupLabel className="h-7 px-3 text-[11px] font-bold tracking-[0.12em] text-slate-500">
                <span>{section.title}</span>
              </SidebarGroupLabel>

              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {links.map((link) => {
                    if (link.children) {
                      const children = link.children.filter(isLinkAllowed);
                      if (!children.length) return null;

                      const isOpen = openLink === link.label;
                      const isActiveParent = children.some((child) =>
                        child.end ? pathname === child.to : pathname === child.to || pathname.startsWith(`${child.to}/`)
                      );

                      return (
                        <SidebarMenuItem key={link.label}>
                          <SidebarMenuButton
                            type="button"
                            isActive={isActiveParent}
                            tooltip={link.label}
                            onClick={() => setOpenLink(isOpen ? null : link.label)}
                            aria-expanded={isOpen}
                            aria-label={link.label}
                            className="text-sidebar-foreground/80 h-9 gap-3 rounded-lg px-3 text-sm font-medium data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700">
                            <HugeiconsIcon
                              icon={link.icon}
                              size={20}
                              className={isActiveParent ? "text-primary" : "text-slate-500"}
                            />
                            <span className="flex-1 text-left group-data-[collapsible=icon]:hidden">{link.label}</span>
                            <ChevronDown
                              className={`size-4 shrink-0 text-slate-400 transition-transform duration-200 group-data-[collapsible=icon]:hidden ${isOpen ? "rotate-180" : ""}`}
                            />
                          </SidebarMenuButton>

                          {isOpen && (
                            <SidebarMenu className="mt-1 ml-5 border-l border-slate-200 pl-2 group-data-[collapsible=icon]:ml-0 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:pl-0">
                              {children.map((child) => {
                                const isActive = child.end
                                  ? pathname === child.to
                                  : pathname === child.to || pathname.startsWith(`${child.to}/`);

                                return (
                                  <SidebarMenuItem key={child.to}>
                                    <SidebarMenuButton
                                      asChild
                                      isActive={isActive}
                                      tooltip={child.label}
                                      className="text-sidebar-foreground/75 h-8 gap-3 rounded-lg px-3 text-[13px] font-medium data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700">
                                      <Link to={child.to}>
                                        <HugeiconsIcon
                                          icon={child.icon}
                                          size={17}
                                          className={isActive ? "text-primary" : "text-slate-400"}
                                        />
                                        <span className="group-data-[collapsible=icon]:hidden">{child.label}</span>
                                      </Link>
                                    </SidebarMenuButton>
                                  </SidebarMenuItem>
                                );
                              })}
                            </SidebarMenu>
                          )}
                        </SidebarMenuItem>
                      );
                    }

                    const isActive = link.end
                      ? pathname === link.to
                      : pathname === link.to || pathname.startsWith(`${link.to}/`);

                    return (
                      <SidebarMenuItem key={link.to}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          tooltip={link.label}
                          className="text-sidebar-foreground/80 h-9 gap-3 rounded-lg px-3 text-sm font-medium data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700">
                          <Link to={link.to}>
                            <HugeiconsIcon
                              icon={link.icon}
                              size={20}
                              className={isActive ? "text-primary" : "text-slate-500"}
                            />
                            <span>{link.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
    </Sidebar>
  );
};

export default AppSidebar;
