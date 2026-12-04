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
      { to: "/dashboard/bidding", label: "Bidding", icon: GavelIcon },
      { to: "/dashboard/subcontracts", label: "Subcontracts", icon: FileStackIcon },
      { to: "/dashboard/work-activities", label: "Work Activities", icon: Wrench01Icon },
      {
        to: "",
        label: "Procurement",
        icon: DeliveryTruck01Icon,
        children: [
          { to: "/dashboard/requisitions", label: "Requisitions", icon: ClipboardListIcon },
          { to: "/dashboard/purchasing", label: "Purchasing", icon: ShoppingCart01Icon },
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
  const [openSection, setOpenSection] = useState<string | null>(() => {
    return (
      sidebarSections.find((section) =>
        section.links.some((link) => {
          if (link.children) {
            return link.children.some((child) => pathname === child.to || pathname.startsWith(`${child.to}/`));
          }
          return pathname === link.to || pathname.startsWith(`${link.to}/`);
        })
      )?.title ?? "OPERATIONS"
    );
  });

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
    <Sidebar>
      <SidebarHeader className="border-sidebar-border h-18 shrink-0 justify-center border-b px-4">
        <a href="/dashboard" className="group flex items-center gap-3" aria-label={`${configProperties.appName} home`}>
          <img
            src={configProperties.logo.src}
            alt={configProperties.logo.alt}
            className="size-9 shrink-0 rounded-lg ring-1 ring-black/5"
          />
          <div className="min-w-0">
            <span className="text-foreground block truncate text-[15px] leading-5 font-semibold tracking-tight">
              {configProperties.appName}
            </span>
            <span className="text-muted-foreground block truncate text-[11px] leading-4">
              {configProperties.version}
            </span>
          </div>
        </a>
      </SidebarHeader>
      <SidebarContent className="px-2 py-3">
        <SidebarGroup className="p-0 pb-3">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === "/dashboard"}
                  className="text-sidebar-foreground/75 data-[active=true]:bg-secondary data-[active=true]:text-foreground h-10 gap-3 rounded-lg px-3 text-[14px] font-medium">
                  <a href="/dashboard">
                    <HugeiconsIcon icon={Home01Icon} size={18} />
                    <span>Home</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {sidebarSections.map((section) => {
          const links = section.links.filter(isLinkAllowed);
          if (!links.length) return null;

          const isSectionOpen = openSection === section.title;

          return (
            <SidebarGroup key={section.title} className="border-sidebar-border border-t p-0 py-2">
              <SidebarGroupLabel
                asChild
                className="text-muted-foreground h-10 px-3 text-[11px] font-semibold tracking-[0.08em]">
                <button
                  type="button"
                  aria-expanded={isSectionOpen}
                  className="hover:text-foreground hover:bg-secondary/60 w-full cursor-pointer rounded font-medium"
                  onClick={() => setOpenSection(isSectionOpen ? null : section.title)}>
                  <HugeiconsIcon icon={section.icon} size={17} className="text-sidebar-foreground/60 mr-2" />
                  <span className="flex-1 text-left">{section.title}</span>
                  <ChevronDown
                    className={`text-sidebar-foreground/45 size-4 shrink-0 transition-transform duration-200 ${isSectionOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </SidebarGroupLabel>

              {isSectionOpen && (
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0.5 pt-0.5">
                    {links.map((link) => {
                      if (link.children) {
                        const children = link.children.filter(isLinkAllowed);
                        if (!children.length) return null;

                        const isOpen = openLink === link.label;
                        const isActiveParent = children.some((child) =>
                          child.end
                            ? pathname === child.to
                            : pathname === child.to || pathname.startsWith(`${child.to}/`)
                        );

                        return (
                          <SidebarMenuItem key={link.label}>
                            <SidebarMenuButton
                              type="button"
                              isActive={isActiveParent}
                              onClick={() => setOpenLink(isOpen ? null : link.label)}
                              aria-expanded={isOpen}
                              className="text-sidebar-foreground/75 data-[active=true]:bg-secondary data-[active=true]:text-foreground h-10 gap-3 rounded px-3 text-[14px] font-normal data-[active=true]:font-medium">
                              <HugeiconsIcon
                                icon={link.icon}
                                size={18}
                                className={isActiveParent ? "text-foreground" : "text-sidebar-foreground/55"}
                              />
                              <span className="flex-1 text-left">{link.label}</span>
                              <ChevronDown
                                className={`text-sidebar-foreground/45 size-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                              />
                            </SidebarMenuButton>

                            {isOpen && (
                              <SidebarMenu className="mt-0.5 ml-4 gap-0.5">
                                {children.map((child) => {
                                  const isActive = child.end
                                    ? pathname === child.to
                                    : pathname === child.to || pathname.startsWith(`${child.to}/`);

                                  return (
                                    <SidebarMenuItem key={child.to}>
                                      <SidebarMenuButton
                                        asChild
                                        isActive={isActive}
                                        className="text-sidebar-foreground/75 data-[active=true]:bg-secondary data-[active=true]:text-foreground h-9 gap-3 rounded px-3 text-[13px] font-normal data-[active=true]:font-medium">
                                        <Link to={child.to}>
                                          <HugeiconsIcon
                                            icon={child.icon}
                                            size={16}
                                            className={isActive ? "text-foreground" : "text-sidebar-foreground/55"}
                                          />
                                          <span>{child.label}</span>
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
                            className="text-sidebar-foreground/75 data-[active=true]:bg-secondary data-[active=true]:text-foreground h-10 gap-3 rounded px-3 text-[14px] font-normal data-[active=true]:font-medium">
                            <Link to={link.to}>
                              <HugeiconsIcon
                                icon={link.icon}
                                size={18}
                                className={isActive ? "text-foreground" : "text-sidebar-foreground/55"}
                              />
                              <span>{link.label}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              )}
            </SidebarGroup>
          );
        })}
      </SidebarContent>
    </Sidebar>
  );
};

export default AppSidebar;
