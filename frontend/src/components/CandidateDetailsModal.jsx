import { format } from "date-fns";
import { CalendarIcon, Mail, Phone, MapPin, Vote } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export default function CandidateDetailsModal({ candidate, isOpen, onClose }) {
  if (!candidate) return null;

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-2xl font-bold">
            Candidate Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row gap-6">
            <Avatar className="h-32 w-32">
              <AvatarImage
                src={candidate.photo || "/placeholder.svg"}
                alt={candidate.name}
              />
              <AvatarFallback className="text-2xl">
                {candidate.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">{candidate.name}</h2>
              <p className="text-muted-foreground">
                Running for {candidate.role_display}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Badge
                  variant="outline"
                  className={`text-xs ${getRoleColors(
                    candidate.role_display
                  ).badge}`}
                >
                  {candidate.role_display}
                </Badge>
                {getStatusBadge(candidate.is_active ? "Active" : "Inactive")}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Vote className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm font-medium">{candidate.votes.toLocaleString()} Votes</span>
                </div>
                <div className="flex items-center gap-3">
                  <CalendarIcon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm">
                    Registered on {format(new Date(candidate.created_at), "MMM dd, yyyy")}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {candidate.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">{candidate.email}</span>
                  </div>
                )}
                {candidate.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">{candidate.phone}</span>
                  </div>
                )}
                {candidate.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{candidate.address}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {candidate.campaign_slogan && (
              <Card>
                <CardHeader>
                  <CardTitle>Campaign Slogan</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-base italic text-muted-foreground">
                    "{candidate.campaign_slogan}"
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 pt-4 mt-6 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
