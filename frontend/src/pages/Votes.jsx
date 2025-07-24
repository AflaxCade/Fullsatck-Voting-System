import { useState } from "react";
import {
  Vote,
  MapPin,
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
import DashboardLayout from "@/components/DashboardLayout";
import VoteDetailsModal from "@/components/VoteDetailsModal";
import ExportVotesDropdown from "../components/ExportVotesDropdown";
import Pagination from "../components/Pagination";
import { votesData } from "../data/dummy";

function Votes() {
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [electionFilter, setElectionFilter] = useState("all");
  const [selectedVote, setSelectedVote] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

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
  const totalPages = Math.ceil(filteredVotes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentVotes = filteredVotes.slice(startIndex, endIndex);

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

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Votes</CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {votesData.length.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+234</span> in last 24h
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Verified Votes
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {votesData.filter((v) => v.status === "Verified").length}
            </div>
            <p className="text-xs text-muted-foreground">
              {(
                (votesData.filter((v) => v.status === "Verified").length /
                  votesData.length) *
                100
              ).toFixed(1)}
              % of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Review
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {votesData.filter((v) => v.status === "Pending").length}
            </div>
            <p className="text-xs text-muted-foreground">
              Awaiting verification
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flagged Votes</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {votesData.filter((v) => v.status === "Flagged").length}
            </div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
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
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="flagged">Flagged</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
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
                  <TableHead className="min-w-[200px]">Voter</TableHead>
                  <TableHead className="min-w-[180px]">Election</TableHead>
                  <TableHead className="min-w-[180px]">
                    Candidate Voted
                  </TableHead>
                  <TableHead className="min-w-[120px]">Vote Time</TableHead>
                  <TableHead className="min-w-[120px]">Location</TableHead>
                  <TableHead className="min-w-[100px]">Status</TableHead>
                  <TableHead className="min-w-[120px]">Device</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentVotes.map((vote) => (
                  <TableRow key={vote.id}>
                    <TableCell className="min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src="/placeholder.svg"
                            alt={vote.voterName}
                          />
                          <AvatarFallback>
                            {vote.voterName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{vote.voterName}</div>
                          <div className="text-sm text-muted-foreground">
                            {vote.voterId}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[180px]">
                      <div className="font-medium">{vote.electionTitle}</div>
                    </TableCell>
                    <TableCell className="min-w-[180px]">
                      <div className="space-y-1">
                        <div className="font-medium">{vote.candidateName}</div>
                        <Badge
                          variant="outline"
                          className={`text-xs ${getPartyColor(
                            vote.candidateParty
                          )}`}
                        >
                          {vote.candidateParty}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      <div className="text-sm">
                        <div>{format(vote.voteTime, "MMM dd, yyyy")}</div>
                        <div className="text-muted-foreground">
                          {format(vote.voteTime, "h:mm a")}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{vote.location}</span>
                      </div>
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      {getStatusBadge(vote.status)}
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      <div className="text-sm text-muted-foreground">
                        {vote.deviceInfo}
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
              Showing {startIndex + 1} to{" "}
              {Math.min(endIndex, filteredVotes.length)} of{" "}
              {filteredVotes.length} votes
              {filteredVotes.length !== votesData.length && (
                <span> (filtered from {votesData.length} total)</span>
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
