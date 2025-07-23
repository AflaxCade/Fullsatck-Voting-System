import { useState } from "react";
import {
  Download,
  FileText,
  FileSpreadsheet,
  FileJson,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export default function ExportUsersDropdown({ users }) {
  const [isExporting, setIsExporting] = useState(false);

  const exportToCSV = async () => {
    try {
      setIsExporting(true);

      const headers = [
        "ID",
        "Name",
        "Email",
        "Phone",
        "Role",
        "Status",
        "Last Login",
        "Join Date",
        "Permissions",
        "Votes Count",
        "Elections Managed",
      ];

      const csvContent = [
        headers.join(","),
        ...users.map((user) =>
          [
            user.id,
            `"${user.name}"`,
            user.email,
            user.phone,
            user.role,
            user.status,
            format(user.lastLogin, "yyyy-MM-dd HH:mm:ss"),
            format(user.joinDate, "yyyy-MM-dd"),
            user.permissions.join("; "),
            user.votesCount,
            user.electionsManaged,
          ].join(",")
        ),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      downloadFile(
        blob,
        `users_export_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.csv`
      );
      toast.success(
        `CSV Export Successful, Exported ${users.length} users to CSV file.`
      );
    } catch (error) {
      toast.error("Export Failed, There was an error exporting to CSV.");
    } finally {
      setIsExporting(false);
    }
  };

  const exportToExcel = async () => {
    try {
      setIsExporting(true);

      const headers = [
        "ID",
        "Name",
        "Email",
        "Phone",
        "Role",
        "Status",
        "Last Login",
        "Join Date",
        "Permissions",
        "Votes Count",
        "Elections Managed",
      ];

      const csvContent = [
        headers.join("\t"),
        ...users.map((user) =>
          [
            user.id,
            user.name,
            user.email,
            user.phone,
            user.role,
            user.status,
            format(user.lastLogin, "yyyy-MM-dd HH:mm:ss"),
            format(user.joinDate, "yyyy-MM-dd"),
            user.permissions.join("; "),
            user.votesCount,
            user.electionsManaged,
          ].join("\t")
        ),
      ].join("\n");

      const BOM = "\uFEFF";
      const blob = new Blob([BOM + csvContent], {
        type: "application/vnd.ms-excel;charset=utf-8;",
      });
      downloadFile(
        blob,
        `users_export_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.xls`
      );
      toast.success(
        `Excel Export Successful, Exported ${users.length} users to Excel file.`
      );
    } catch (error) {
      toast.error("Export Failed, There was an error exporting to Excel.");
    } finally {
      setIsExporting(false);
    }
  };

  const exportToJSON = async () => {
    try {
      setIsExporting(true);

      const jsonData = {
        exportDate: new Date().toISOString(),
        totalUsers: users.length,
        users: users.map((user) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          lastLogin: user.lastLogin,
          joinDate: user.joinDate,
          permissions: user.permissions,
          votesCount: user.votesCount,
          electionsManaged: user.electionsManaged,
        })),
      };

      const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
        type: "application/json;charset=utf-8;",
      });
      downloadFile(
        blob,
        `users_export_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.json`
      );
      toast.success(
        `JSON Export Successful, Exported ${users.length} users to JSON file.`
      );
    } catch (error) {
      toast.error("Export Failed, There was an error exporting to JSON.");
    } finally {
      setIsExporting(false);
    }
  };

  const downloadFile = (blob, filename) => {
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button disabled={isExporting || users.length === 0} variant="outline" size="sm">
          {isExporting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Export Users
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={exportToCSV} disabled={isExporting}>
          <FileText className="mr-2 h-4 w-4" />
          Export as CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToExcel} disabled={isExporting}>
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          Export as Excel
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToJSON} disabled={isExporting}>
          <FileJson className="mr-2 h-4 w-4" />
          Export as JSON
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
