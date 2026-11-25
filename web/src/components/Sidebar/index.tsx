import {
  ArchiveBoxIcon,
  ArrowsRightLeftIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  HomeIcon,
  IdentificationIcon,
  Squares2X2Icon,
  UserMinusIcon,
  UserPlusIcon,
  UsersIcon,
  WrenchScrewdriverIcon
} from '@heroicons/react/24/outline';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { NavLink } from 'react-router-dom';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (arg: boolean) => void;
}

interface SidebarLink {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  end?: boolean;
  adminOnly?: boolean;
}

interface SidebarSection {
  title: 'MENU' | 'SETTINGS';
  links: SidebarLink[];
}

const sidebarSections: SidebarSection[] = [
  {
    title: 'MENU',
    links: [
      { to: '/dashboard', label: 'Home', icon: HomeIcon, end: true },
      { to: '/dashboard/quotations', label: 'Quotations', icon: CalendarDaysIcon },
      { to: '/dashboard/customers', label: 'Customers', icon: UsersIcon },
      { to: '/dashboard/material-prices', label: 'Materials', icon: Squares2X2Icon },
      { to: '/dashboard/inventory/warehouse', label: 'Warehouse Inventory', icon: ArchiveBoxIcon },
      { to: '/dashboard/inventory/warehouses', label: 'Warehouses', icon: BuildingOfficeIcon },
      { to: '/dashboard/inventory/stock-movement', label: 'Stock In / Out', icon: ArrowsRightLeftIcon },
      { to: '/dashboard/inventory/project-allocation', label: 'Project Allocation', icon: BriefcaseIcon },
      { to: '/dashboard/work-activities', label: 'Work Activities', icon: WrenchScrewdriverIcon },
      { to: '/dashboard/personnel', label: 'Personnel', icon: IdentificationIcon }
    ]
  },
  {
    title: 'SETTINGS',
    links: [
      { to: '/dashboard/settings/invite-user', label: 'Invite User', icon: UserPlusIcon, adminOnly: true },
      { to: '/dashboard/settings/users', label: 'User Management', icon: UserMinusIcon, adminOnly: true }
    ]
  }
];

const Sidebar = ({ sidebarOpen, setSidebarOpen }: SidebarProps) => {
  const trigger = useRef<any>(null);
  const sidebar = useRef<any>(null);

  const storedSidebarExpanded = localStorage.getItem('sidebar-expanded');
  const [sidebarExpanded, _setSidebarExpanded] = useState(
    storedSidebarExpanded === null ? false : storedSidebarExpanded === 'true'
  );

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!sidebar.current || !trigger.current) return;
      if (!sidebarOpen || sidebar.current.contains(target) || trigger.current.contains(target)) return;
      setSidebarOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  });

  // close if the esc key is pressed
  
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  useEffect(() => {
    localStorage.setItem('sidebar-expanded', sidebarExpanded.toString());
    if (sidebarExpanded) {
      document.querySelector('body')?.classList.add('sidebar-expanded');
    } else {
      document.querySelector('body')?.classList.remove('sidebar-expanded');
    }
  }, [sidebarExpanded]);

  const userRole = localStorage.getItem('userRole') as string;

  return (
    <aside
      ref={sidebar}
      className={`absolute left-0 top-0 z-9999 flex h-screen w-64 flex-col overflow-y-hidden border-r border-slate-200 bg-white text-13  duration-300 ease-linear lg:static lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
      <div className="flex items-center justify-between gap-2 px-6 py-5.5 lg:py-6.5">
        <NavLink to="/" className={'text-center text-lg font-bold'}>
          {/* <img src={Logo} className=" h-14" alt="Logo" /> */}
          Your logo
        </NavLink>

        <button
          ref={trigger}
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-controls="sidebar"
          aria-expanded={sidebarOpen}
          className="block lg:hidden">
          <svg
            className="fill-current"
            width="20"
            height="18"
            viewBox="0 0 20 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg">
            <path
              d="M19 8.175H2.98748L9.36248 1.6875C9.69998 1.35 9.69998 0.825 9.36248 0.4875C9.02498 0.15 8.49998 0.15 8.16248 0.4875L0.399976 8.3625C0.0624756 8.7 0.0624756 9.225 0.399976 9.5625L8.16248 17.4375C8.31248 17.5875 8.53748 17.7 8.76248 17.7C8.98748 17.7 9.17498 17.625 9.36248 17.475C9.69998 17.1375 9.69998 16.6125 9.36248 16.275L3.02498 9.8625H19C19.45 9.8625 19.825 9.4875 19.825 9.0375C19.825 8.55 19.45 8.175 19 8.175Z"
              fill=""
            />
          </svg>
        </button>
      </div>

      <div className="no-scrollbar flex flex-col overflow-y-auto text-black duration-300 ease-linear">
        <nav className="mt-5 px-4 py-4 lg:px-6">
          {sidebarSections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-4 ml-4 text-sm font-semibold text-bodydark2">{section.title}</h3>

              <ul className="mb-6 flex flex-col gap-1.5">
                {section.links
                  .filter((item) => !item.adminOnly || userRole === 'ADMIN')
                  .map(({ to, label, icon: Icon, end }) => (
                    <li key={to}>
                      <NavLink
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-2.5 rounded px-4 py-2.5 text-xs duration-300 ease-in-out hover:bg-primary hover:text-white ${
                            isActive ? 'bg-primary text-white' : ''
                          }`
                        }>
                        <Icon className="h-5" />
                        {label}
                      </NavLink>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
