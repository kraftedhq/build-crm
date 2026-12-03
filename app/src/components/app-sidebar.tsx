import {
  Archive01Icon,
  ArrowLeftRightIcon,
  Briefcase01Icon,
  Building02Icon,
  CalendarDaysIcon,
  DashboardSquare01Icon,
  Home01Icon,
  IdentificationIcon,
  UserMinus01Icon,
  UserMultiple03Icon,
  Wrench01Icon
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem
} from "@/components/ui/sidebar";
import { configProperties } from "@/config";
import { getCookie } from "@/lib/auth-headers";

interface SidebarLink {
  to: string;
  label: string;
  icon: typeof Home01Icon;
  end?: boolean;
  allowedRoles?: readonly string[];
}

interface SidebarSection {
  title: "MENU" | "SETTINGS";
  links: SidebarLink[];
}

const sidebarSections: SidebarSection[] = [
  {
    title: "MENU",
    links: [
      { to: "/dashboard", label: "Home", icon: Home01Icon, end: true },
      { to: "/dashboard/quotations", label: "Quotations", icon: CalendarDaysIcon },
      { to: "/dashboard/requisitions", label: "Requisitions", icon: Briefcase01Icon },
      { to: "/dashboard/purchasing", label: "Purchasing", icon: ArrowLeftRightIcon },
      { to: "/dashboard/bidding", label: "Bidding", icon: CalendarDaysIcon },
      { to: "/dashboard/subcontracts", label: "Subcontracts", icon: Building02Icon },
      { to: "/dashboard/customers", label: "Customers", icon: UserMultiple03Icon },
      { to: "/dashboard/suppliers", label: "Suppliers", icon: Building02Icon },
      { to: "/dashboard/material-prices", label: "Materials", icon: DashboardSquare01Icon },
      { to: "/dashboard/inventory/warehouse", label: "Warehouse Inventory", icon: Archive01Icon },
      { to: "/dashboard/inventory/warehouses", label: "Warehouses", icon: Building02Icon },
      { to: "/dashboard/inventory/stock-movement", label: "Stock In / Out", icon: ArrowLeftRightIcon },
      { to: "/dashboard/inventory/project-allocation", label: "Project Allocation", icon: Briefcase01Icon },
      { to: "/dashboard/work-activities", label: "Work Activities", icon: Wrench01Icon },
      { to: "/dashboard/personnel", label: "Personnel", icon: IdentificationIcon }
    ]
  },
  {
    title: "SETTINGS",
    links: [
      {
        to: "/dashboard/settings/users",
        label: "User Management",
        icon: UserMinus01Icon,
        allowedRoles: [configProperties.roles.admin]
      }
    ]
  }
];

const AppSidebar = () => {
  const userRole = getCookie("userRole");
  const pathname = typeof window === "undefined" ? "" : window.location.pathname;

  return (
    <Sidebar>
      <SidebarHeader className="flex h-18 shrink-0 justify-center border-b border-gray-300 px-4">
        <a href="/dashboard" className="flex items-center gap-3" aria-label={`${configProperties.appName} home`}>
          <img src={configProperties.logo.src} alt={configProperties.logo.alt} className="size-9 shrink-0 rounded-lg" />
          <div className="min-w-0">
            <span className="block truncate font-semibold">{configProperties.appName}</span>
            <span className="text-muted-foreground block text-xs">{configProperties.version}</span>
          </div>
        </a>
      </SidebarHeader>
      <SidebarContent>
        {sidebarSections.map((section) => {
          const links = section.links.filter(
            (link) => !link.allowedRoles || (userRole !== null && link.allowedRoles.includes(userRole))
          );

          if (!links.length) return null;

          return (
            <SidebarGroup key={section.title}>
              <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {links.map((link) => {
                    const isActive = link.end
                      ? pathname === link.to
                      : pathname === link.to || pathname.startsWith(`${link.to}/`);

                    return (
                      <SidebarMenuItem key={link.to}>
                        <SidebarMenuButton asChild isActive={isActive}>
                          <a href={link.to}>
                            <HugeiconsIcon icon={link.icon} size={18} />
                            <span>{link.label}</span>
                          </a>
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
