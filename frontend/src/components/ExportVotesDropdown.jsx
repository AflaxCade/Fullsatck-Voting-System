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

export default function ExportVotesDropdown({ votes }) {
  const [isExporting, setIsExporting] = useState(false);

  const exportToCSV = async () => {
    try {
      setIsExporting(true);

      const headers = [
        "Vote ID",
        "Voter Name",
        "Voter Email",
        "Voter ID",
        "Election",
        "Candidate",
        "Party",
        "Vote Time",
        "Location",
        "Status",
        "IP Address",
        "Device",
      ];

      const csvContent = [
        headers.join(","),
        ...votes.map((vote) =>
          [
            vote.id,
            `"${vote.voterName}"`,
            vote.voterEmail,
            vote.voterId,
            `"${vote.electionTitle}"`,
            `"${vote.candidateName}"`,
            `"${vote.candidateParty}"`,
            format(vote.voteTime, "yyyy-MM-dd HH:mm:ss"),
            `"${vote.location}"`,
            vote.status,
            vote.ipAddress,
            `"${vote.deviceInfo}"`,
          ].join(",")
        ),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      downloadFile(
        blob,
        `votes_export_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.csv`
      );
      toast.success(
        `CSV Export Successful, Exported ${votes.length} votes to CSV file.`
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
        "Vote ID",
        "Voter Name",
        "Voter Email",
        "Voter ID",
        "Election",
        "Candidate",
        "Party",
        "Vote Time",
        "Location",
        "Status",
        "IP Address",
        "Device",
      ];

      const csvContent = [
        headers.join("\t"),
        ...votes.map((vote) =>
          [
            vote.id,
            vote.voterName,
            vote.voterEmail,
            vote.voterId,
            vote.electionTitle,
            vote.candidateName,
            vote.candidateParty,
            format(vote.voteTime, "yyyy-MM-dd HH:mm:ss"),
            vote.location,
            vote.status,
            vote.ipAddress,
            vote.deviceInfo,
          ].join("\t")
        ),
      ].join("\n");

      const BOM = "\uFEFF";
      const blob = new Blob([BOM + csvContent], {
        type: "application/vnd.ms-excel;charset=utf-8;",
      });
      downloadFile(
        blob,
        `votes_export_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.xls`
      );
      toast.success(
        `Excel Export Successful, Exported ${votes.length} votes to Excel file.`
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
        totalVotes: votes.length,
        votes: votes.map((vote) => ({
          id: vote.id,
          voter: {
            name: vote.voterName,
            email: vote.voterEmail,
            voterId: vote.voterId,
          },
          election: {
            title: vote.electionTitle,
          },
          candidate: {
            name: vote.candidateName,
            party: vote.candidateParty,
          },
          voteDetails: {
            timestamp: vote.voteTime.toISOString(),
            location: vote.location,
            status: vote.status,
          },
          technical: {
            ipAddress: vote.ipAddress,
            deviceInfo: vote.deviceInfo,
          },
        })),
      };

      const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
        type: "application/json;charset=utf-8;",
      });
      downloadFile(
        blob,
        `votes_export_${format(new Date(), "yyyy-MM-dd_HH-mm-ss")}.json`
      );
      toast.success(
        `JSON Export Successful, Exported ${votes.length} votes to JSON file.`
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
        <Button disabled={isExporting}>
          {isExporting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Export Votes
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
