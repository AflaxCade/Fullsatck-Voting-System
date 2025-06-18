import React from "react";
import { SidebarProvider, SidebarInset } from "./ui/sidebar";
import AppSidebar from "./AppSidebar";
import AppHeader from "./AppHeader";

function DashboardLayout({ children, searchPlaceholder, searchValue, onSearchChange }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader
          searchPlaceholder={searchPlaceholder}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
        />
        <div className="flex flex-1 flex-col gap-4 p-4">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default DashboardLayout;
