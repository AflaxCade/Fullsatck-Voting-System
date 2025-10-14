import { useState, useEffect } from "react";
import {
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton"
import DashboardLayout from "@/components/DashboardLayout";
import VoteDetailsModal from "@/components/VoteDetailsModal";
import ExportVotesDropdown from "../components/ExportVotesDropdown";
import Pagination from "../components/Pagination";
import { votesData } from "../data/dummy";
import useApi from "../hooks/useApi";

function Votes() {
  const [votes, setVotes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalVotes, setTotalVotes] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [electionFilter, setElectionFilter] = useState("all");
  const [selectedVote, setSelectedVote] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true)
  const { fetchVotes } = useApi();


  useEffect(() => {
    const getVotes = async () => {
      setIsLoading(true);
      try {
        const data = await fetchVotes(currentPage);
        setVotes(data.results);
        setTotalVotes(data.count);
      } catch (error) {
        console.error("Error fetching votes:", error);
      } finally {
        setIsLoading(false);
      }
    };

    getVotes();
  }, [currentPage]);

  // Get unique elections for filter
  const uniqueElections = Array.from(
    new Set(votesData.map((v) => v.electionTitle))
  );

  // Filter votes
  const filteredVotes = votesData.filter((vote) => {
    const matchesSearch =
      vote.voterName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vote.voterEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vote.voterId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vote.candidateName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      vote.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesElection =
      electionFilter === "all" || vote.electionTitle === electionFilter;

    return matchesSearch && matchesStatus && matchesElection;
  });

  // Pagination
  const totalPages = Math.ceil(totalVotes / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;


  // View vote details
  const handleViewVote = (vote) => {
    setSelectedVote(vote);
    setIsDetailsModalOpen(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Verified":
        return (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
            <CheckCircle className="mr-1 h-3 w-3" />
            Verified
          </Badge>
        );
      case "Pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        );
      case "Flagged":
        return (
          <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
            <AlertTriangle className="mr-1 h-3 w-3" />
            Flagged
          </Badge>
        );
      case "Rejected":
        return (
          <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300">
            <XCircle className="mr-1 h-3 w-3" />
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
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
    <DashboardLayout searchPlaceholder="Search votes...">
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
              <Skeleton className="h-9 w-48" />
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
      searchPlaceholder="Search votes..."
      searchValue={searchTerm}
      onSearchChange={setSearchTerm}
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Votes</h1>
          <p className="text-muted-foreground">
            Monitor and verify all votes cast in the system.
          </p>
        </div>
        <ExportVotesDropdown votes={filteredVotes} />
      </div>

      {/* Votes Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <div>
              <CardTitle>Votes Log</CardTitle>
              <CardDescription>
                Real-time monitoring of all votes cast in the system.
              </CardDescription>
            </div>
            <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2">
              <Select value={electionFilter} onValueChange={setElectionFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Election" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Elections</SelectItem>
                  {uniqueElections.map((election) => (
                    <SelectItem key={election} value={election}>
                      {election}
                    </SelectItem>
                  ))}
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
                  <TableHead className="min-w-[200px]">Voter</TableHead>
                  <TableHead className="min-w-[180px]">Election</TableHead>
                  <TableHead className="min-w-[180px]">
                    Candidate Voted
                  </TableHead>
                  <TableHead className="min-w-[120px]">Vote Time</TableHead>
                  <TableHead className="min-w-[100px]">Status</TableHead>
                  <TableHead className="min-w-[120px]">Device</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {votes.map((vote) => (
                  <TableRow key={vote.id}>
                    <TableCell className="font-medium">{vote.id}</TableCell>
                    <TableCell className="min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={vote.voter.photo}
                            alt={vote.voter.first_name + " " + vote.voter.last_name}
                          />
                          <AvatarFallback>
                            {vote.voter.first_name + " " + vote.voter.last_name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{vote.voter.first_name + " " + vote.voter.last_name}</div>
                          <div className="text-sm text-muted-foreground">
                            {vote.voter.id}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[180px]">
                      <div className="font-medium">{vote.election.election_type} Election</div>
                      {format(vote.election.start_date, "yyyy")}
                    </TableCell>
                    <TableCell className="min-w-[180px]">
                      <div className="space-y-1">
                        <div className="font-medium">{vote.candidate.name}</div>
                        <Badge
                          variant="outline"
                          className={`text-xs ${getRoleColors(
                            vote.candidate.role_display
                          ).badge}`}
                        >
                          {vote.candidate.role_display}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      <div className="text-sm">
                        <div>{format(vote.timestamp, "MMM dd, yyyy")}</div>
                        <div className="text-muted-foreground">
                          {format(vote.timestamp, "h:mm a")}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      {getStatusBadge("Verified")}
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      <div className="text-sm text-muted-foreground">
                        {vote.device || "Unknown Device"}
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[70px]">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewVote(vote)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Results info */}
          <div className="flex items-center justify-between space-x-2 py-4">
            <div className="text-sm text-muted-foreground">
              Showing {totalVotes > 0 ? startIndex + 1 : 0} to{" "}
               {startIndex + votes.length} of {totalVotes} votes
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

      {/* Vote Details Modal */}
      <VoteDetailsModal
        vote={selectedVote}
        open={isDetailsModalOpen}
        onOpenChange={setIsDetailsModalOpen}
      />
    </DashboardLayout>
  );
}

export default Votes;
