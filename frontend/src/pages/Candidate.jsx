import { useState } from "react";
import {
  Users,
  Vote,
  TrendingUp,
  UserCheck,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Filter,
  X,
  Download,
  FileText,
  FileSpreadsheet,
  FileJson,
  File,
  CalendarIcon,
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import DashboardLayout from "@/components/DashboardLayout";
import { candidatesData } from "../data/dummy";
import { CandidateDetailsModal } from "../components/candidate-details-modal";
import { AddCandidateModal } from "../components/add-candidate-modal";
import { EditCandidateModal } from "../components/edit-candidate-modal";
import { DeleteCandidateDialog } from "../components/delete-candidate-dialog";
import Pagination from "../components/Pagination";

const uniqueParties = Array.from(new Set(candidatesData.map((c) => c.party)));
const uniquePositions = Array.from(
  new Set(candidatesData.map((c) => c.position))
);

export default function Candidate() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [partyFilter, setPartyFilter] = useState("all");
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingCandidate, setDeletingCandidate] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Advanced filter states
  const [dateRange, setDateRange] = useState({
    from: undefined,
    to: undefined,
  });
  const [voteRange, setVoteRange] = useState([0, 20000]);
  const [selectedParties, setSelectedParties] = useState([]);
  const [selectedPositions, setSelectedPositions] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Clear all filters
  const clearAllFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPartyFilter("all");
    setDateRange({ from: undefined, to: undefined });
    setVoteRange([0, 20000]);
    setSelectedParties([]);
    setSelectedPositions([]);
    setCurrentPage(1);
  };

  // Filter candidates based on search and filters
  const filteredCandidates = candidatesData.filter((candidate) => {
    const matchesSearch =
      candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.party.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      candidate.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesParty =
      partyFilter === "all" || candidate.party === partyFilter;

    // Advanced filters
    const matchesDateRange =
      !dateRange.from ||
      !dateRange.to ||
      (candidate.registrationDate >= dateRange.from &&
        candidate.registrationDate <= dateRange.to);
    const matchesVoteRange =
      candidate.votes >= voteRange[0] && candidate.votes <= voteRange[1];
    const matchesSelectedParties =
      selectedParties.length === 0 || selectedParties.includes(candidate.party);
    const matchesSelectedPositions =
      selectedPositions.length === 0 ||
      selectedPositions.includes(candidate.position);

    return (
      matchesSearch &&
      matchesStatus &&
      matchesParty &&
      matchesDateRange &&
      matchesVoteRange &&
      matchesSelectedParties &&
      matchesSelectedPositions
    );
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCandidates = filteredCandidates.slice(startIndex, endIndex);

  // Check if any advanced filters are active
  const hasActiveAdvancedFilters =
    dateRange.from ||
    dateRange.to ||
    voteRange[0] > 0 ||
    voteRange[1] < 20000 ||
    selectedParties.length > 0 ||
    selectedPositions.length > 0;

  // Export functions
  const exportToCSV = () => {
    const headers = [
      "ID",
      "Name",
      "Party",
      "Position",
      "Age",
      "Experience",
      "Status",
      "Votes",
      "Registration Date",
    ];
    const csvContent = [
      headers.join(","),
      ...filteredCandidates.map((candidate) =>
        [
          candidate.id,
          `"${candidate.name}"`,
          `"${candidate.party}"`,
          `"${candidate.position}"`,
          candidate.age,
          `"${candidate.experience}"`,
          candidate.status,
          candidate.votes,
          `"${format(candidate.registrationDate, "yyyy-MM-dd")}"`,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `candidates_${format(new Date(), "yyyy-MM-dd")}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    const exportData = {
      exportDate: new Date().toISOString(),
      totalRecords: filteredCandidates.length,
      filters: {
        searchTerm,
        statusFilter,
        partyFilter,
        dateRange,
        voteRange,
        selectedParties,
        selectedPositions,
      },
      data: filteredCandidates.map((candidate) => ({
        ...candidate,
        registrationDate: candidate.registrationDate.toISOString(),
      })),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `candidates_${format(new Date(), "yyyy-MM-dd")}.json`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    // Create Excel-compatible CSV with UTF-8 BOM
    const headers = [
      "ID",
      "Name",
      "Party",
      "Position",
      "Age",
      "Experience",
      "Status",
      "Votes",
      "Registration Date",
    ];
    const csvContent = [
      headers.join("\t"),
      ...filteredCandidates.map((candidate) =>
        [
          candidate.id,
          candidate.name,
          candidate.party,
          candidate.position,
          candidate.age,
          candidate.experience,
          candidate.status,
          candidate.votes,
          format(candidate.registrationDate, "yyyy-MM-dd"),
        ].join("\t")
      ),
    ].join("\n");

    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `candidates_${format(new Date(), "yyyy-MM-dd")}.xlsx`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    // Create a simple HTML table for PDF conversion
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Candidates Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; text-align: center; }
          .meta { margin-bottom: 20px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .status-active { color: #22c55e; font-weight: bold; }
          .status-inactive { color: #ef4444; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>VoteApp - Candidates Report</h1>
        <div class="meta">
          <p><strong>Generated:</strong> ${format(new Date(), "PPP 'at' p")}</p>
          <p><strong>Total Records:</strong> ${filteredCandidates.length}</p>
          ${
            searchTerm
              ? `<p><strong>Search Term:</strong> "${searchTerm}"</p>`
              : ""
          }
          ${
            statusFilter !== "all"
              ? `<p><strong>Status Filter:</strong> ${statusFilter}</p>`
              : ""
          }
          ${
            partyFilter !== "all"
              ? `<p><strong>Party Filter:</strong> ${partyFilter}</p>`
              : ""
          }
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Party</th>
              <th>Position</th>
              <th>Age</th>
              <th>Experience</th>
              <th>Status</th>
              <th>Votes</th>
              <th>Registration Date</th>
            </tr>
          </thead>
          <tbody>
            ${filteredCandidates
              .map(
                (candidate) => `
              <tr>
                <td>${candidate.id}</td>
                <td>${candidate.name}</td>
                <td>${candidate.party}</td>
                <td>${candidate.position}</td>
                <td>${candidate.age}</td>
                <td>${candidate.experience}</td>
                <td class="status-${candidate.status.toLowerCase()}">${
                  candidate.status
                }</td>
                <td>${candidate.votes.toLocaleString()}</td>
                <td>${format(candidate.registrationDate, "MMM dd, yyyy")}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: "text/html" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `candidates_report_${format(new Date(), "yyyy-MM-dd")}.html`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    alert(
      "HTML file downloaded! To convert to PDF:\n\n1. Open the downloaded HTML file in your browser\n2. Press Ctrl+P (or Cmd+P on Mac)\n3. Select 'Save as PDF' as the destination\n4. Click 'Save'"
    );
  };

  const handleViewDetails = (candidate) => {
    // Enhance candidate data with additional details for the modal
    const enhancedCandidate = {
      ...candidate,
      email: `${candidate.name
        .toLowerCase()
        .replace(/\s+/g, ".")}@campaign.com`,
      phone: `+1 (555) ${Math.floor(Math.random() * 900) + 100}-${
        Math.floor(Math.random() * 9000) + 1000
      }`,
      address: `${Math.floor(Math.random() * 9999) + 1} Main St, ${
        candidate.party.includes("Democratic")
          ? "Blue City"
          : candidate.party.includes("Republican")
          ? "Red Town"
          : "Purple Village"
      }, ST 12345`,
      biography: `${candidate.name} is a dedicated public servant with ${candidate.experience} of experience in politics and community service. Born and raised in the district, they have been a strong advocate for progressive policies and community development. Their commitment to transparency and accountability has earned them widespread support from constituents across party lines.`,
      education: [
        "Bachelor of Arts in Political Science - State University",
        "Master of Public Administration - National University",
        candidate.experience.includes("20") ||
        candidate.experience.includes("15")
          ? "Juris Doctor - Law School"
          : null,
      ].filter(Boolean),
      achievements: [
        "Led successful campaign for education funding increase",
        "Authored landmark environmental protection legislation",
        "Established community outreach programs",
        "Received 'Public Servant of the Year' award",
      ],
      platform: [
        "Strengthen public education and increase teacher pay",
        "Expand access to affordable healthcare",
        "Promote sustainable economic development",
        "Improve infrastructure and transportation",
        "Support small businesses and entrepreneurship",
      ],
      campaignGoals: [
        "Increase voter turnout by 25%",
        "Raise $500,000 for campaign activities",
        "Host 50 community town halls",
        "Build coalition of diverse supporters",
      ],
      endorsements: [
        "Teachers Union Local 123",
        "Environmental Action Group",
        "Small Business Association",
        "Veterans Affairs Committee",
      ],
      socialMedia: {
        website: `https://${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}.com`,
        twitter: `https://twitter.com/${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}`,
        facebook: `https://facebook.com/${candidate.name
          .toLowerCase()
          .replace(/\s+/g, "")}`,
      },
    };

    setSelectedCandidate(enhancedCandidate);
    setIsDetailsModalOpen(true);
  };

  const handleEditCandidate = (candidate) => {
    setEditingCandidate(candidate);
    setIsEditModalOpen(true);
  };

  const handleSaveCandidate = (updatedCandidate) => {
    // In a real app, this would make an API call to update the candidate
    console.log("Candidate updated:", updatedCandidate);
    alert(`${updatedCandidate.name} has been updated successfully!`);
    setIsEditModalOpen(false);
    setEditingCandidate(null);
  };

  const handleDeleteCandidate = (candidate) => {
    setDeletingCandidate(candidate);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async (candidate) => {
    setIsDeleting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    console.log("Candidate deleted:", candidate);
    alert(`${candidate.name} has been deleted successfully!`);
    setIsDeleting(false);
    setIsDeleteDialogOpen(false);
    setDeletingCandidate(null);
  };

  const getStatusBadge = (status) => {
    return status === "Active" ? (
      <Badge
        variant="default"
        className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      >
        Active
      </Badge>
    ) : (
      <Badge
        variant="secondary"
        className="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
      >
        Inactive
      </Badge>
    );
  };

  const getPartyColor = (party) => {
    switch (party) {
      case "Democratic Party":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "Republican Party":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "Independent":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      case "Green Party":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  return (
    <DashboardLayout
      searchPlaceholder="Search candidates..."
      searchValue={searchTerm}
      onSearchChange={setSearchTerm}
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Candidates</h1>
          <p className="text-muted-foreground">
            Manage and view all candidates in the voting system.
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Candidate
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Candidates
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{candidatesData.length}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+2</span> from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Candidates
            </CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {candidatesData.filter((c) => c.status === "Active").length}
            </div>
            <p className="text-xs text-muted-foreground">Currently running</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Votes</CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {candidatesData
                .reduce((sum, c) => sum + c.votes, 0)
                .toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all candidates
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Parties</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(candidatesData.map((c) => c.party)).size}
            </div>
            <p className="text-xs text-muted-foreground">Different parties</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <div>
              <CardTitle>Candidates List</CardTitle>
              <CardDescription>
                A list of all candidates with their details and current status.
              </CardDescription>
            </div>
            <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2">
              {/* Export Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Export ({filteredCandidates.length})
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Export Options</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={exportToCSV}>
                    <File className="mr-2 h-4 w-4" />
                    Export as CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={exportToExcel}>
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    Export as Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={exportToJSON}>
                    <FileJson className="mr-2 h-4 w-4" />
                    Export as JSON
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={exportToPDF}>
                    <FileText className="mr-2 h-4 w-4" />
                    Export as PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value={partyFilter} onValueChange={setPartyFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Party" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Parties</SelectItem>
                  <SelectItem value="Democratic Party">Democratic</SelectItem>
                  <SelectItem value="Republican Party">Republican</SelectItem>
                  <SelectItem value="Independent">Independent</SelectItem>
                  <SelectItem value="Green Party">Green Party</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Advanced Filters */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <Filter className="mr-2 h-4 w-4" />
                Advanced Filters
                {hasActiveAdvancedFilters && (
                  <Badge
                    variant="secondary"
                    className="ml-2 h-5 w-5 rounded-full p-0 text-xs"
                  >
                    {[
                      dateRange.from || dateRange.to ? 1 : 0,
                      voteRange[0] > 0 || voteRange[1] < 20000 ? 1 : 0,
                      selectedParties.length,
                      selectedPositions.length,
                    ].reduce((a, b) => a + b, 0)}
                  </Badge>
                )}
              </Button>

              {hasActiveAdvancedFilters && (
                <div className="flex flex-wrap items-center gap-2">
                  {dateRange.from && (
                    <Badge variant="secondary" className="gap-1 text-xs">
                      Date: {format(dateRange.from, "MMM dd")}
                      {dateRange.to && ` - ${format(dateRange.to, "MMM dd")}`}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-4 w-4 p-0 hover:bg-transparent"
                        onClick={() =>
                          setDateRange({ from: undefined, to: undefined })
                        }
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  )}
                  {(voteRange[0] > 0 || voteRange[1] < 20000) && (
                    <Badge variant="secondary" className="gap-1 text-xs">
                      Votes: {voteRange[0].toLocaleString()} -{" "}
                      {voteRange[1].toLocaleString()}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-4 w-4 p-0 hover:bg-transparent"
                        onClick={() => setVoteRange([0, 20000])}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  )}
                  {selectedParties.map((party) => (
                    <Badge
                      key={party}
                      variant="secondary"
                      className="gap-1 text-xs"
                    >
                      {party}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-4 w-4 p-0 hover:bg-transparent"
                        onClick={() =>
                          setSelectedParties((prev) =>
                            prev.filter((p) => p !== party)
                          )
                        }
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                  {selectedPositions.map((position) => (
                    <Badge
                      key={position}
                      variant="secondary"
                      className="gap-1 text-xs"
                    >
                      {position}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-4 w-4 p-0 hover:bg-transparent"
                        onClick={() =>
                          setSelectedPositions((prev) =>
                            prev.filter((p) => p !== position)
                          )
                        }
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllFilters}
                    className="text-muted-foreground hover:text-foreground text-xs"
                  >
                    Clear all
                  </Button>
                </div>
              )}
            </div>

            {showAdvancedFilters && (
              <Card className="mb-4">
                <CardContent className="pt-6">
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {/* Date Range Filter */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Registration Date Range
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {dateRange.from ? (
                              dateRange.to ? (
                                <>
                                  {format(dateRange.from, "LLL dd, y")} -{" "}
                                  {format(dateRange.to, "LLL dd, y")}
                                </>
                              ) : (
                                format(dateRange.from, "LLL dd, y")
                              )
                            ) : (
                              <span>Pick a date range</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            initialFocus
                            mode="range"
                            defaultMonth={dateRange.from}
                            selected={dateRange}
                            onSelect={setDateRange}
                            numberOfMonths={2}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* Vote Range Filter */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Vote Count Range
                      </Label>
                      <div className="px-3">
                        <Slider
                          value={voteRange}
                          onValueChange={setVoteRange}
                          max={20000}
                          min={0}
                          step={500}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>{voteRange[0].toLocaleString()}</span>
                          <span>{voteRange[1].toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    {/* Multi-select Party Filter */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Parties</Label>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {uniqueParties.map((party) => (
                          <div
                            key={party}
                            className="flex items-center space-x-2"
                          >
                            <Checkbox
                              id={`party-${party}`}
                              checked={selectedParties.includes(party)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedParties((prev) => [
                                    ...prev,
                                    party,
                                  ]);
                                } else {
                                  setSelectedParties((prev) =>
                                    prev.filter((p) => p !== party)
                                  );
                                }
                              }}
                            />
                            <Label
                              htmlFor={`party-${party}`}
                              className="text-sm font-normal cursor-pointer"
                            >
                              {party}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Multi-select Position Filter */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Positions</Label>
                      <div className="space-y-2 max-h-32 overflow-y-auto">
                        {uniquePositions.map((position) => (
                          <div
                            key={position}
                            className="flex items-center space-x-2"
                          >
                            <Checkbox
                              id={`position-${position}`}
                              checked={selectedPositions.includes(position)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedPositions((prev) => [
                                    ...prev,
                                    position,
                                  ]);
                                } else {
                                  setSelectedPositions((prev) =>
                                    prev.filter((p) => p !== position)
                                  );
                                }
                              }}
                            />
                            <Label
                              htmlFor={`position-${position}`}
                              className="text-sm font-normal cursor-pointer"
                            >
                              {position}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table className="min-w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Candidate</TableHead>
                  <TableHead className="min-w-[120px]">Party</TableHead>
                  <TableHead className="min-w-[100px]">Position</TableHead>
                  <TableHead className="min-w-[60px]">Age</TableHead>
                  <TableHead className="min-w-[100px]">Experience</TableHead>
                  <TableHead className="min-w-[80px]">Status</TableHead>
                  <TableHead className="text-right min-w-[80px]">
                    Votes
                  </TableHead>
                  <TableHead className="min-w-[100px]">Registered</TableHead>
                  <TableHead className="w-[70px] min-w-[70px]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentCandidates.map((candidate) => (
                  <TableRow key={candidate.id}>
                    <TableCell className="min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarImage
                            src={candidate.avatar || "/placeholder.svg"}
                            alt={candidate.name}
                          />
                          <AvatarFallback>
                            {candidate.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <div className="font-medium truncate">
                            {candidate.name}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      <Badge
                        variant="outline"
                        className={`${getPartyColor(
                          candidate.party
                        )} text-xs whitespace-nowrap`}
                      >
                        {candidate.party}
                      </Badge>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      {candidate.position}
                    </TableCell>
                    <TableCell className="min-w-[60px]">
                      {candidate.age}
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      {candidate.experience}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {getStatusBadge(candidate.status)}
                    </TableCell>
                    <TableCell className="text-right font-medium min-w-[80px]">
                      {candidate.votes.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground min-w-[100px]">
                      {format(candidate.registrationDate, "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell className="min-w-[70px]">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => handleViewDetails(candidate)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleEditCandidate(candidate)}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteCandidate(candidate)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Results info */}
          <div className="flex items-center justify-between space-x-2 py-4">
            <div className="text-sm text-muted-foreground">
              Showing {startIndex + 1} to{" "}
              {Math.min(endIndex, filteredCandidates.length)} of{" "}
              {filteredCandidates.length} candidates
              {filteredCandidates.length !== candidatesData.length && (
                <span> (filtered from {candidatesData.length} total)</span>
              )}
            </div>
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        </CardContent>
      </Card>

      {/* Modals and Dialogs */}
      <CandidateDetailsModal
        candidate={selectedCandidate}
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedCandidate(null);
        }}
      />
      <AddCandidateModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
      <EditCandidateModal
        candidate={editingCandidate}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingCandidate(null);
        }}
        onSave={handleSaveCandidate}
      />
      <DeleteCandidateDialog
        candidate={deletingCandidate}
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          // Ensure clean state reset
          setIsDeleteDialogOpen(false);
          setDeletingCandidate(null);
          setIsDeleting(false);

          // Force cleanup of any modal artifacts
          setTimeout(() => {
            document.body.style.overflow = "";
            document.body.style.pointerEvents = "";
          }, 50);
        }}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </DashboardLayout>
  );
}
