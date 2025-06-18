import React from "react";
import { SidebarProvider, SidebarInset } from "./ui/sidebar";
import AppSidebar from "./AppSidebar";
import AppHeader from "./AppHeader";

function DashboardLayout({ children, searchPlaceholder, searchValue, onSearchChange }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <AppHeader
          searchPlaceholder={searchPlaceholder}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
        />
        <div className="flex flex-1 flex-col gap-4 p-4 min-w-0 overflow-x-hidden">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default DashboardLayout;
