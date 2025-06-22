import { format } from "date-fns";
import {
  CalendarIcon,
  Mail,
  Phone,
  MapPin,
  Award,
  Users,
  Vote,
  Clock,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";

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

  const votePercentage =
    candidate.votePercentage || Math.round((candidate.votes / 20000) * 100);
  const totalVoters = candidate.totalVoters || 20000;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-2xl font-bold">
            Candidate Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex flex-col items-center md:items-start space-y-4">
              <Avatar className="h-32 w-32">
                <AvatarImage
                  src={candidate.avatar || "/placeholder.svg"}
                  alt={candidate.name}
                />
                <AvatarFallback className="text-2xl">
                  {candidate.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-bold">{candidate.name}</h2>
                <p className="text-muted-foreground">
                  Running for {candidate.position}
                </p>
                <div className="flex flex-wrap gap-2 mt-2 justify-center md:justify-start">
                  <Badge
                    variant="outline"
                    className={getPartyColor(candidate.party)}
                  >
                    {candidate.party}
                  </Badge>
                  {getStatusBadge(candidate.status)}
                </div>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic Info */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Age: {candidate.age} years</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Experience: {candidate.experience}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Registered:{" "}
                      {format(candidate.registrationDate, "MMM dd, yyyy")}
                    </span>
                  </div>
                  {candidate.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{candidate.email}</span>
                    </div>
                  )}
                  {candidate.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{candidate.phone}</span>
                    </div>
                  )}
                  {candidate.address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{candidate.address}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Vote Statistics */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Vote Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Votes</span>
                      <span className="font-medium">
                        {candidate.votes.toLocaleString()}
                      </span>
                    </div>
                    <Progress value={votePercentage} className="h-2" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{votePercentage}% of total votes</span>
                      <span>{totalVoters.toLocaleString()} total voters</span>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-2">
                    <Vote className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Ranking: #{Math.floor(Math.random() * 10) + 1} in{" "}
                      {candidate.position} race
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Support base: {Math.floor(Math.random() * 50000) + 10000}{" "}
                      followers
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Biography Section */}
          {candidate.biography && (
            <Card>
              <CardHeader>
                <CardTitle>Biography</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{candidate.biography}</p>
              </CardContent>
            </Card>
          )}

          {/* Education & Achievements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {candidate.education && candidate.education.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Education</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {candidate.education.map((edu, index) => (
                      <li
                        key={index}
                        className="text-sm flex items-start gap-2"
                      >
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                        {edu}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {candidate.achievements && candidate.achievements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Key Achievements</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {candidate.achievements.map((achievement, index) => (
                      <li
                        key={index}
                        className="text-sm flex items-start gap-2"
                      >
                        <Award className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        {achievement}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Platform & Campaign Goals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {candidate.platform && candidate.platform.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Campaign Platform</CardTitle>
                  <CardDescription>
                    Key policy positions and priorities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {candidate.platform.map((item, index) => (
                      <li
                        key={index}
                        className="text-sm flex items-start gap-2"
                      >
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {candidate.campaignGoals && candidate.campaignGoals.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Campaign Goals</CardTitle>
                  <CardDescription>
                    Primary objectives for this election
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {candidate.campaignGoals.map((goal, index) => (
                      <li
                        key={index}
                        className="text-sm flex items-start gap-2"
                      >
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                        {goal}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Endorsements */}
          {candidate.endorsements && candidate.endorsements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Endorsements</CardTitle>
                <CardDescription>
                  Organizations and individuals supporting this candidate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {candidate.endorsements.map((endorsement, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {endorsement}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Social Media & Contact */}
          {candidate.socialMedia && (
            <Card>
              <CardHeader>
                <CardTitle>Contact & Social Media</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  {candidate.socialMedia.website && (
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={candidate.socialMedia.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Website
                      </a>
                    </Button>
                  )}
                  {candidate.socialMedia.twitter && (
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={candidate.socialMedia.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Twitter
                      </a>
                    </Button>
                  )}
                  {candidate.socialMedia.facebook && (
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={candidate.socialMedia.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Facebook
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button>
            <Mail className="mr-2 h-4 w-4" />
            Contact Candidate
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
