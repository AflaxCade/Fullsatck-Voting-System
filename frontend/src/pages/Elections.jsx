import { useState, useEffect } from "react";
import {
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
import { format, parseISO, isBefore, isAfter } from "date-fns";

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
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/DashboardLayout";

import AddElectionModal from "@/components/AddElectionModal";
import ElectionDetailsModal from "@/components/ElectionDetailsModal";
import EditElectionModal from "@/components/EditElectionModal";
import DeleteElectionDialog from "@/components/DeleteElectionDialog";
import StartElectionDialog from "@/components/StartElectionDialog";
import PauseElectionDialog from "@/components/PauseElectionDialog";
import ExportResultsModal from "@/components/ExportResultsModal";
import Pagination from "../components/Pagination";
import useApi from "../hooks/useApi";
import useDebounce from "../hooks/useDebounce";
import useMeta from "../hooks/useMeta";

export default function Elections() {
  const [elections, setElections] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalElections, setTotalElections] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 1000);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  const [selectedElection, setSelectedElection] = useState(null);
  const [addElectionOpen, setAddElectionOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [startDialogOpen, setStartDialogOpen] = useState(false);
  const [pauseDialogOpen, setPauseDialogOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const { fetchElections } = useApi();

  useMeta({
    title: "Elections",
    description: "Manage and monitor all elections in the system.",
  });

  useEffect(() => {
    const getElections = async () => {
      setIsLoading(true);
      try {
        const filters = {};
        if (typeFilter !== "all") filters.election_type = typeFilter;
        if (debouncedSearchTerm) filters.search = debouncedSearchTerm;

        const data = await fetchElections(currentPage, filters);
        setElections(data.results);
        setTotalElections(data.count);
      } catch (error) {
        console.error("Error fetching elections:", error);
      } finally {
        setIsLoading(false);
      }
    };

    getElections();
  }, [currentPage, typeFilter, debouncedSearchTerm]);

  function getElectionStatus(election) {
    const now = new Date();
    const start = parseISO(election.start_date);
    const end = parseISO(election.end_date);

    if (isAfter(start, now)) {
      return "Upcoming"   // hasn't started yet
    }
    if (isBefore(end, now)) {
      return "Ended"  // already ended
    }
    return "Active"       // between start and end
  }

  // Pagination
  const totalPages = Math.ceil(totalElections / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const getStatusBadge = (status) => {
    switch (status) {
      case "Active":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            Active
          </Badge>
        );
      case "Ended":
        return (
          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            Ended
          </Badge>
        );
      case "Upcoming":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
            Upcoming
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
      case "Ended":
        return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case "Upcoming":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "Draft":
        return <Edit className="h-4 w-4 text-gray-600" />;
      default:
        return <XCircle className="h-4 w-4 text-red-600" />;
    }
  };

  const getElectionColors = (type) => {
    switch (type) {
      case "Presidential":
        return {
          badge: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
        }
      case "Vice Presidential":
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
    <DashboardLayout
      searchPlaceholder="Search elections..."
      searchValue={searchTerm}
      onSearchChange={setSearchTerm}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-10 w-36" />
      </div>
      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <div className="space-y-2">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-64" />
            </div>
            <div className="flex space-x-2">
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-9 w-40" />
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
                    {Array.from({ length: 9 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );

  if (isLoading) {
    return <LoadingSkeleton />;
  }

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
                  <TableHead className="min-w-[80px]">ID</TableHead>
                  <TableHead className="min-w-[250px]">Election</TableHead>
                  <TableHead className="min-w-[100px]">Election Type</TableHead>
                  <TableHead className="min-w-[100px]">Status</TableHead>
                  <TableHead className="min-w-[120px]">Start date</TableHead>
                  <TableHead className="min-w-[120px]">End date</TableHead>
                  <TableHead className="min-w-[100px]">Candidates</TableHead>
                  <TableHead className="min-w-[100px]">Votes</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {elections.map((election) => {
                  const status = getElectionStatus(election);
                  return (
                    <TableRow key={election.id}>
                      <TableCell className="min-w-[80px] font-medium">
                        {election.id}
                      </TableCell>
                      <TableCell className="min-w-[250px]">
                        <div className="space-y-1">
                          <div className="font-medium">
                            {election.election_type} Election {format(election.start_date, "yyyy")}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[100px]">
                        <Badge
                          variant="outline" className={`text-xs ${getElectionColors(election.election_type).badge}`}>
                          {election.election_type}
                        </Badge>
                      </TableCell>
                      <TableCell className="min-w-[100px]">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(status)}
                          {getStatusBadge(status)}
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[120px]">
                        <div className="text-sm">
                          <div>
                            {format(parseISO(election.start_date), "MMM dd, yyyy")}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[120px]">
                        <div className="text-sm">
                          <div>
                            {format(parseISO(election.end_date), "MMM dd, yyyy")}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[100px]">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{election.candidates.length}</span>
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[100px]">
                        <div className="flex items-center gap-2">
                          <Vote className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {election.candidates
                              .reduce((acc, c) => acc + c.votes, 0)
                              .toLocaleString()}
                          </span>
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
                            {status === "Draft" && (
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
                            {status === "Active" && (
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
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Results info */}
          <div className="flex items-center justify-between space-x-2 py-4">
            <div className="text-sm text-muted-foreground">
              Showing {totalElections > 0 ? startIndex + 1 : 0} to{" "}
              {startIndex + elections.length} of {totalElections} elections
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
