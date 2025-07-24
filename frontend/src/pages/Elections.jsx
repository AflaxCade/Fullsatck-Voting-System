import { useState } from "react";
import {
  Calendar,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Play,
  Pause,
  Users,
  Vote,
  Clock,
  CheckCircle,
  XCircle,
  Download,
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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import DashboardLayout from "@/components/DashboardLayout";

import AddElectionModal from "@/components/AddElectionModal";
import ElectionDetailsModal from "@/components/ElectionDetailsModal";
import EditElectionModal from "@/components/EditElectionModal";
import DeleteElectionDialog from "@/components/DeleteElectionDialog";
import StartElectionDialog from "@/components/StartElectionDialog";
import PauseElectionDialog from "@/components/PauseElectionDialog";
import ExportResultsModal from "@/components/ExportResultsModal";
import Pagination from "../components/Pagination";
import { electionsData } from "@/data/dummy";

export default function Elections() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [selectedElection, setSelectedElection] = useState(null);
  const [addElectionOpen, setAddElectionOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [startDialogOpen, setStartDialogOpen] = useState(false);
  const [pauseDialogOpen, setPauseDialogOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  // Filter elections
  const filteredElections = electionsData.filter((election) => {
    const matchesSearch =
      election.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      election.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      election.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      election.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesType = typeFilter === "all" || election.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Pagination
  const totalPages = Math.ceil(filteredElections.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentElections = filteredElections.slice(startIndex, endIndex);

  const getStatusBadge = (status) => {
    switch (status) {
      case "Active":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            Active
          </Badge>
        );
      case "Completed":
        return (
          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            Completed
          </Badge>
        );
      case "Scheduled":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
            Scheduled
          </Badge>
        );
      case "Draft":
        return <Badge variant="secondary">Draft</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Active":
        return <Play className="h-4 w-4 text-green-600" />;
      case "Completed":
        return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case "Scheduled":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "Draft":
        return <Edit className="h-4 w-4 text-gray-600" />;
      default:
        return <XCircle className="h-4 w-4 text-red-600" />;
    }
  };

  return (
    <DashboardLayout
      searchPlaceholder="Search elections..."
      searchValue={searchTerm}
      onSearchChange={setSearchTerm}
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Elections</h1>
          <p className="text-muted-foreground">
            Manage and monitor all elections in the system.
          </p>
        </div>
        <Button onClick={() => setAddElectionOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Election
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Elections
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{electionsData.length}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+1</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Elections
            </CardTitle>
            <Play className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {electionsData.filter((e) => e.status === "Active").length}
            </div>
            <p className="text-xs text-muted-foreground">Currently running</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Votes Cast
            </CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {electionsData
                .reduce((sum, e) => sum + e.totalVotes, 0)
                .toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all elections
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Average Turnout
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(
                electionsData.reduce((sum, e) => sum + e.turnoutRate, 0) /
                electionsData.length
              ).toFixed(1)}
              %
            </div>
            <p className="text-xs text-muted-foreground">Voter participation</p>
          </CardContent>
        </Card>
      </div>

      {/* Elections Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <div>
              <CardTitle>Elections List</CardTitle>
              <CardDescription>
                Manage all elections and their current status.
              </CardDescription>
            </div>
            <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Presidential">Presidential</SelectItem>
                  <SelectItem value="Governor">Governor</SelectItem>
                  <SelectItem value="Senate">Senate</SelectItem>
                  <SelectItem value="Mayor">Mayor</SelectItem>
                  <SelectItem value="Local">Local</SelectItem>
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
                  <TableHead className="min-w-[250px]">Election</TableHead>
                  <TableHead className="min-w-[100px]">Type</TableHead>
                  <TableHead className="min-w-[100px]">Status</TableHead>
                  <TableHead className="min-w-[120px]">Duration</TableHead>
                  <TableHead className="min-w-[100px]">Candidates</TableHead>
                  <TableHead className="min-w-[100px]">Votes</TableHead>
                  <TableHead className="min-w-[100px]">Turnout</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentElections.map((election) => (
                  <TableRow key={election.id}>
                    <TableCell className="min-w-[250px]">
                      <div className="space-y-1">
                        <div className="font-medium">{election.title}</div>
                        <div className="text-sm text-muted-foreground line-clamp-2">
                          {election.description}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      <Badge variant="outline">{election.type}</Badge>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(election.status)}
                        {getStatusBadge(election.status)}
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      <div className="text-sm">
                        <div>{format(election.startDate, "MMM dd, yyyy")}</div>
                        <div className="text-muted-foreground">
                          to {format(election.endDate, "MMM dd, yyyy")}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{election.totalCandidates}</span>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      <div className="flex items-center gap-2">
                        <Vote className="h-4 w-4 text-muted-foreground" />
                        <span>{election.totalVotes.toLocaleString()}</span>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      <div className="space-y-1">
                        <div className="text-sm font-medium">
                          {election.turnoutRate.toFixed(1)}%
                        </div>
                        <Progress
                          value={election.turnoutRate}
                          className="h-1"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[70px]">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedElection(election);
                              setDetailsModalOpen(true);
                            }}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedElection(election);
                              setEditModalOpen(true);
                            }}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Election
                          </DropdownMenuItem>
                          {election.status === "Draft" && (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedElection(election);
                                setStartDialogOpen(true);
                              }}
                            >
                              <Play className="mr-2 h-4 w-4" />
                              Start Election
                            </DropdownMenuItem>
                          )}
                          {election.status === "Active" && (
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedElection(election);
                                setPauseDialogOpen(true);
                              }}
                            >
                              <Pause className="mr-2 h-4 w-4" />
                              Pause Election
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedElection(election);
                              setExportModalOpen(true);
                            }}
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Export Results
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => {
                              setSelectedElection(election);
                              setDeleteDialogOpen(true);
                            }}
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
              {Math.min(endIndex, filteredElections.length)} of{" "}
              {filteredElections.length} elections
              {filteredElections.length !== electionsData.length && (
                <span> (filtered from {electionsData.length} total)</span>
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
      {/* Modals */}
      <AddElectionModal
        open={addElectionOpen}
        onOpenChange={setAddElectionOpen}
      />

      <ElectionDetailsModal
        open={detailsModalOpen}
        onOpenChange={setDetailsModalOpen}
        election={selectedElection}
      />

      <EditElectionModal
        open={editModalOpen}
        onOpenChange={setEditModalOpen}
        election={selectedElection}
      />

      <DeleteElectionDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        election={selectedElection}
      />

      <StartElectionDialog
        open={startDialogOpen}
        onOpenChange={setStartDialogOpen}
        election={selectedElection}
      />

      <PauseElectionDialog
        open={pauseDialogOpen}
        onOpenChange={setPauseDialogOpen}
        election={selectedElection}
      />

      <ExportResultsModal
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
        election={selectedElection}
      />
    </DashboardLayout>
  );
}
