import React, { type ReactNode, useState } from "react";
import AppSidebar from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { FeatureSearchProvider } from "@/context/feature-search-context";
import Header from "../header";

const DefaultLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <FeatureSearchProvider>
      <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <AppSidebar />

        <SidebarInset className="bg-white">
          <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

          <main>
            <div className="mx-auto max-h-screen max-w-screen-2xl p-5">{children}</div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </FeatureSearchProvider>
  );
};

export default DefaultLayout;
