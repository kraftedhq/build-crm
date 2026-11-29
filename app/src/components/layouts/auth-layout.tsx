import type { ReactNode } from "react";
import { configProperties } from "@/config";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-layout flex min-h-svh flex-col items-center px-4 py-8">
      <div className="flex w-full flex-1 items-center justify-center">{children}</div>
      <footer className="text-auth-footer pt-6 text-[10px]">
        <a
          href={`mailto:${configProperties.supportEmail}?subject=Privacy%20Policy`}
          className="text-primary underline-offset-4 hover:underline">
          Privacy Policy
        </a>
      </footer>
    </main>
  );
}
