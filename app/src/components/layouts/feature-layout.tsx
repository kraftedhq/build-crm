import type { ReactNode } from "react";

interface FeatureLayoutProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function FeatureLayout({ title, description, action, className, children }: FeatureLayoutProps) {
  return (
    <section className={className ?? "space-y-5"}>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {description ? <p className="text-muted-foreground mt-1 text-sm">{description}</p> : null}
        </div>
        {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
      </header>

      {children}
    </section>
  );
}
