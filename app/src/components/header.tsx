import { type FormEvent, useEffect, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useFeatureSearchControl, useFeatureSearchValue } from "@/context/feature-search-context";
import DropdownUser from "./user-dropdown";

const featureSearchPlaceholders: Record<string, string> = {
  "/dashboard/bidding": "Search in Bidding",
  "/dashboard/contracts": "Search in Contracts",
  "/dashboard/customers": "Search in Customers",
  "/dashboard/departments": "Search in Departments",
  "/dashboard/inventory/project-allocation": "Search project allocations",
  "/dashboard/inventory/stock-movement": "Search stock movements",
  "/dashboard/inventory/warehouse": "Search inventory",
  "/dashboard/inventory/warehouses": "Search in Warehouses",
  "/dashboard/material-prices": "Search in Material Prices",
  "/dashboard/payroll": "Search in Payroll",
  "/dashboard/personnel": "Search in Personnel",
  "/dashboard/projects": "Search in Projects",
  "/dashboard/purchase-orders": "Search in Purchase Orders",
  "/dashboard/quotations": "Search in Quotations",
  "/dashboard/requisitions": "Search in Requisitions",
  "/dashboard/settings/users": "Search in Users",
  "/dashboard/suppliers": "Search in Suppliers",
  "/dashboard/work-activities": "Search in Work Activities"
};

const Header = (props: { sidebarOpen: string | boolean | undefined; setSidebarOpen: (arg0: boolean) => void }) => {
  const { pathname } = useLocation();
  const featureSearch = useFeatureSearchValue();
  const setFeatureSearch = useFeatureSearchControl();
  const routePlaceholder = featureSearchPlaceholders[pathname];
  const placeholder = featureSearch?.placeholder ?? routePlaceholder;
  const [searchValue, setSearchValue] = useState(featureSearch?.value ?? "");

  useEffect(() => {
    setSearchValue(featureSearch?.value ?? "");
  }, [featureSearch?.value]);

  useEffect(() => {
    if (!routePlaceholder || featureSearch) return;

    const fallbackSearch = {
      value: "",
      placeholder: routePlaceholder,
      ariaLabel: routePlaceholder,
      onChange: (value: string) =>
        setFeatureSearch({
          value,
          placeholder: routePlaceholder,
          ariaLabel: routePlaceholder,
          onChange: fallbackSearch.onChange,
          onSubmit: fallbackSearch.onSubmit
        }),
      onSubmit: (event: FormEvent<HTMLFormElement>) => event.preventDefault()
    };

    setFeatureSearch(fallbackSearch);
  }, [routePlaceholder, featureSearch, setFeatureSearch]);

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    featureSearch?.onChange(value);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    featureSearch?.onSubmit(event);
  };

  const clearSearch = () => {
    setSearchValue("");
    featureSearch?.onChange("");
  };

  if (!placeholder)
    return (
      <header className="sticky top-0 z-999 flex w-full bg-white">
        <div className="border-sidebar-border/70 flex h-16 grow items-center justify-between border-b px-4 md:px-6 lg:justify-end 2xl:px-11">
          <div />
          <div className="flex items-center gap-3">
            <DropdownUser />
          </div>
        </div>
      </header>
    );

  return (
    <header className="sticky top-0 z-999 flex w-full bg-white">
      <div className="border-sidebar-border/70 flex h-16 grow items-center justify-between border-b px-5 md:px-20">
        <div className="flex items-center gap-3">
          <button
            aria-controls="sidebar"
            onClick={(event) => {
              event.stopPropagation();
              props.setSidebarOpen(!props.sidebarOpen);
            }}
            className="z-99999 block rounded-sm border border-gray-300 bg-white p-1.5 shadow-sm lg:hidden">
            <span className="relative block h-5.5 w-5.5 cursor-pointer">
              <span className="du-block absolute right-0 h-full w-full">
                <span
                  className={`relative top-0 left-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-[0] duration-200 ease-in-out ${!props.sidebarOpen && "w-full! delay-300"}`}
                />
                <span
                  className={`relative top-0 left-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-150 duration-200 ease-in-out ${!props.sidebarOpen && "w-full! delay-400"}`}
                />
                <span
                  className={`relative top-0 left-0 my-1 block h-0.5 w-0 rounded-sm bg-black delay-200 duration-200 ease-in-out ${!props.sidebarOpen && "w-full! delay-500"}`}
                />
              </span>
              <span className="absolute right-0 h-full w-full rotate-45">
                <span
                  className={`absolute top-0 left-2.5 block h-full w-0.5 rounded-sm bg-black delay-300 duration-200 ease-in-out ${!props.sidebarOpen && "h-0! delay-[0]!"}`}
                />
                <span
                  className={`absolute top-2.5 left-0 block h-0.5 w-full rounded-sm bg-black delay-400 duration-200 ease-in-out ${!props.sidebarOpen && "h-0! delay-200!"}`}
                />
              </span>
            </span>
          </button>

          <form className="relative block" onSubmit={handleSearchSubmit}>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <Input
              aria-label={featureSearch?.ariaLabel ?? placeholder}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder={placeholder}
              className="h-9 w-52 pr-9 pl-9 sm:w-72"
              value={searchValue}
            />
            {searchValue ? (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700">
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </form>
        </div>

        <DropdownUser />
      </div>
    </header>
  );
};

export default Header;
