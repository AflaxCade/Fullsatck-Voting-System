import { format } from "date-fns";
import {
  User,
  Calendar,
  MapPin,
  Monitor,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

function VoteDetailsModal({ vote, open, onOpenChange }) {
  if (!vote) return null;

  const getStatusIcon = (status) => {
    switch (status) {
      case "Verified":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "Pending":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "Flagged":
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case "Rejected":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Shield className="h-4 w-4 text-gray-600" />;
    }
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getStatusIcon(vote.status)}
            Vote Details - #{vote.id}
          </DialogTitle>
          <DialogDescription>
            Detailed information about this vote, including voter, election, candidate, and technical details.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Status and Overview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Vote Status</CardTitle>
                {getStatusBadge(vote.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Vote ID
                  </p>
                  <p className="text-lg font-semibold">#{vote.id}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Cast Time
                  </p>
                  <p className="text-lg font-semibold">
                    {format(vote.voteTime, "MMM dd, yyyy")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(vote.voteTime, "h:mm a")}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Location
                  </p>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <p className="text-lg font-semibold">{vote.location}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Voter Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Voter Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src="/placeholder.svg" alt={vote.voterName} />
                    <AvatarFallback>
                      {vote.voterName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-lg">{vote.voterName}</p>
                    <p className="text-muted-foreground">{vote.voterEmail}</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Voter ID
                  </p>
                  <p className="font-mono text-lg">{vote.voterId}</p>
                </div>
              </CardContent>
            </Card>

            {/* Election & Candidate */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Election & Vote
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Election
                  </p>
                  <p className="font-semibold text-lg">{vote.electionTitle}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Candidate Voted For
                  </p>
                  <p className="font-semibold text-lg">{vote.candidateName}</p>
                  <Badge
                    variant="outline"
                    className={`mt-2 ${getPartyColor(vote.candidateParty)}`}
                  >
                    {vote.candidateParty}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Technical Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="h-5 w-5" />
                Technical Information
              </CardTitle>
              <CardDescription>
                Security and device information for this vote
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      IP Address
                    </p>
                    <p className="font-mono text-lg">{vote.ipAddress}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Device Information
                    </p>
                    <p className="text-lg">{vote.deviceInfo}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Verification Status
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusIcon(vote.status)}
                      <span className="text-lg font-semibold">
                        {vote.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Security Level
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Shield className="h-4 w-4 text-green-600" />
                      <span className="text-lg font-semibold text-green-600">
                        High
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Additional Information for Flagged Votes */}
          {vote.status === "Flagged" && (
            <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-200">
                  <AlertTriangle className="h-5 w-5" />
                  Flagged Vote Alert
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-red-700 dark:text-red-300">
                  This vote has been flagged for manual review. Common reasons
                  include duplicate IP addresses, suspicious timing patterns, or
                  technical anomalies during the voting process.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default VoteDetailsModal;
