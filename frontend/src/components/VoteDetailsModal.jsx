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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getStatusIcon("Verified")}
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
                {getStatusBadge("Verified")}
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
                    {format(vote.timestamp, "MMM dd, yyyy")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(vote.timestamp, "h:mm a")}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Location
                  </p>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <p className="text-lg font-semibold">{vote.location || "Unknown Location"}</p>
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
                    <AvatarImage src={vote.voter.photo} alt={vote.voter.first_name + " " + vote.voter.last_name} />
                    <AvatarFallback>
                      {vote.voter.first_name + " " + vote.voter.last_name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-lg">{vote.voter.first_name + " " + vote.voter.last_name}</p>
                    <p className="text-muted-foreground">{vote.voter.email}</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Voter ID
                  </p>
                  <p className="font-mono text-lg">{vote.voter.id}</p>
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
                  <p className="font-semibold text-lg">{vote.election.election_type} Election {format(vote.election.start_date, "yyyy")}</p>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">
                    Candidate Voted For
                  </p>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={vote.candidate.photo} alt={vote.candidate.name} />
                      <AvatarFallback>
                        {vote.candidate.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-lg">{vote.candidate.name}</p>
                      <Badge
                        variant="outline"
                        className={`mt-1 ${getRoleColors(vote.candidate.role_display).badge}`}
                      >
                        {vote.candidate.role_display}
                      </Badge>
                    </div>
                  </div>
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
                    <p className="font-mono text-lg">{vote.ipAddress || "Unknown IP Address"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Device Information
                    </p>
                    <p className="text-lg">{vote.device || "Unknown Device"}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Verification Status
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusIcon("Verified")}
                      <span className="text-lg font-semibold">
                        Verified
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
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default VoteDetailsModal;
