import { useState, useEffect } from "react";
import {
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Download,
  FileText,
  FileSpreadsheet,
  FileJson,
  File,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton"
import DashboardLayout from "@/components/DashboardLayout";
import { candidatesData } from "../data/dummy";
import CandidateDetailsModal from "../components/CandidateDetailsModal";
import AddCandidateModal from "../components/AddCandidateModal";
import EditCandidateModal from "../components/EditCandidateModal";
import DeleteCandidateDialog from "../components/DeleteCandidateDialog";
import Pagination from "../components/Pagination";
import useApi from "../hooks/useApi";


export default function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [totalCandidates, setTotalCandidates] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true)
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
  const { fetchCandidates } = useApi();


  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  useEffect(() => {
    const getCandidates = async () => {
      setIsLoading(true)
      try {
        const filters = {};
        if (statusFilter === 'active') {
          filters.is_active = true;
        } else if (statusFilter === 'inactive') {
          filters.is_active = false;
        }
        const data = await fetchCandidates(currentPage, filters);
        setCandidates(data.results);
        setTotalCandidates(data.count);
      } catch (error) {
        console.error("Error fetching candidates:", error);
      } finally {
        setIsLoading(false);
      }
    }
    getCandidates();
  }, [currentPage, statusFilter]);

  // Advanced filter states
  const [dateRange, setDateRange] = useState({
    from: undefined,
    to: undefined,
  });
  const [voteRange, setVoteRange] = useState([0, 20000]);
  const [selectedParties, setSelectedParties] = useState([]);
  const [selectedPositions, setSelectedPositions] = useState([]);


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

    return (
      matchesSearch &&
      matchesStatus &&
      matchesParty
    );
  });

  // Pagination logic
  const totalPages = Math.ceil(totalCandidates / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;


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
          ${searchTerm
        ? `<p><strong>Search Term:</strong> "${searchTerm}"</p>`
        : ""
      }
          ${statusFilter !== "all"
        ? `<p><strong>Status Filter:</strong> ${statusFilter}</p>`
        : ""
      }
          ${partyFilter !== "all"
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
                <td class="status-${candidate.status.toLowerCase()}">${candidate.status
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
      phone: `+1 (555) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000
        }`,
      address: `${Math.floor(Math.random() * 9999) + 1} Main St, ${candidate.party.includes("Democratic")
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

  const getRoleColors = (type) => {
    switch (type) {
      case "President":
        return {
          badge: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
        }
      case "Vice President":
        return {
          badge: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
        }
      case "Secretary":
        return {
          badge: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
        }
      default:
        return {
          badge: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
        }
    }
  }

  const LoadingSkeleton = () => (
    <DashboardLayout searchPlaceholder="Search candidates...">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>

      {/* Table skeleton */}
      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <div className="space-y-2">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-64" />
            </div>
            <div className="flex space-x-2">
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-9 w-24" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  {Array.from({ length: 9 }).map((_, i) => (
                    <TableHead key={i}>
                      <Skeleton className="h-4 w-20" />
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 10 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-8" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-6 w-16" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-12" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-8 w-8" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  )

  // Show loading state
  if (isLoading) {
    return <LoadingSkeleton />
  }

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

              <Select value={statusFilter} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value="" onValueChange={() => { }}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Candidate Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="president">President</SelectItem>
                  <SelectItem value="vice_president">Vice President</SelectItem>
                  <SelectItem value="secretary">Secretary</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>

          <div className="rounded-md border overflow-x-auto">
            <Table className="min-w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[80px]">ID</TableHead>
                  <TableHead className="min-w-[200px]">Candidate</TableHead>
                  <TableHead className="min-w-[120px]">Position Role</TableHead>
                  <TableHead className="min-w-[100px]">Slogan</TableHead>
                  <TableHead className="text-right min-w-[80px]">
                    Votes
                  </TableHead>
                  <TableHead className="min-w-[80px]">Status</TableHead>
                  <TableHead className="min-w-[100px]">Registered</TableHead>
                  <TableHead className="w-[70px] min-w-[70px]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {candidates.map((candidate) => (
                  <TableRow key={candidate.id}>
                    <TableCell className="font-medium">{candidate.id}</TableCell>
                    <TableCell className="min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 flex-shrink-0">
                          <AvatarImage src={candidate.photo} alt={candidate.name} />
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
                        className={`${getRoleColors(
                          candidate.role_display
                        ).badge} text-xs whitespace-nowrap`}
                      >
                        {candidate.role_display}
                      </Badge>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      {candidate.campaign_slogan}
                    </TableCell>
                    <TableCell className="text-right font-medium min-w-[80px]">
                      {candidate.votes.toLocaleString()}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {getStatusBadge(candidate.is_active ? "Active" : "Inactive")}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground min-w-[100px]">
                      {format(candidate.created_at, "MMM dd, yyyy")}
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
              Showing {totalCandidates > 0 ? startIndex + 1 : 0} to{" "}
              {startIndex + candidates.length} of {totalCandidates} candidates
            </div>
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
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
