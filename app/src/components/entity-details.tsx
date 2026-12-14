import type { ReactNode } from "react";

export interface EntityDetailItem {
  label: ReactNode;
  value: ReactNode;
}

interface EntityDetailsPageLayoutProps {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
}

export function EntityDetailsPageLayout({ sidebar, header, children }: EntityDetailsPageLayoutProps) {
  return (
    <div className="-m-6 grid min-h-[calc(100svh-4rem)] lg:grid-cols-[15rem_minmax(0,1fr)]">
      {sidebar}
      <section className="min-w-0">
        {header}
        <div className="space-y-5 p-6">{children}</div>
      </section>
    </div>
  );
}

interface EntityDetailsSidebarProps<T> {
  title: ReactNode;
  items: T[];
  getItemKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  actions?: ReactNode;
  emptyMessage?: ReactNode;
}

export function EntityDetailsSidebar<T>({
  title,
  items,
  getItemKey,
  renderItem,
  actions,
  emptyMessage = "No items found."
}: EntityDetailsSidebarProps<T>) {
  return (
    <aside className="min-w-0 border-b lg:border-r lg:border-b-0">
      <div className="flex flex-col lg:sticky lg:top-0 lg:max-h-svh">
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3">
          <h2 className="truncate text-sm font-semibold">{title}</h2>
          {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
        </header>
        <nav
          aria-label={typeof title === "string" ? title : undefined}
          className="max-h-56 overflow-y-auto lg:max-h-[calc(100svh-3.5rem)]">
          {items.map((item) => (
            <div key={getItemKey(item)}>{renderItem(item)}</div>
          ))}
          {items.length === 0 ? <p className="text-muted-foreground px-4 py-3 text-sm">{emptyMessage}</p> : null}
        </nav>
      </div>
    </aside>
  );
}

interface EntityDetailsHeaderProps {
  title: ReactNode;
  identifier?: ReactNode;
  actions?: ReactNode;
}

export function EntityDetailsHeader({ title, identifier, actions }: EntityDetailsHeaderProps) {
  return (
    <header className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-6 py-2">
      <div className="flex min-w-0 items-baseline gap-2">
        <h1 className="truncate text-lg font-semibold tracking-tight">{title}</h1>
        {identifier ? <span className="text-muted-foreground shrink-0 text-xs">{identifier}</span> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}

interface EntityDetailsGridProps {
  items: EntityDetailItem[];
  className?: string;
}

export function EntityDetailsGrid({ items, className }: EntityDetailsGridProps) {
  return (
    <dl className={className ?? "grid gap-x-8 gap-y-5 pb-5 sm:grid-cols-2 lg:grid-cols-3"}>
      {items.map((item, index) => (
        <div key={String(item.label) + index}>
          <dt className="text-muted-foreground text-sm">{item.label}</dt>
          <dd className="mt-1 text-sm font-medium wrap-break-word">{item.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

interface EntityDetailsSectionProps {
  title: ReactNode;
  children: ReactNode;
  className?: string;
}

export function EntityDetailsSection({ title, children, className }: EntityDetailsSectionProps) {
  return (
    <section className={className ?? "space-y-3"}>
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}
