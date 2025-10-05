import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router";
import { format, parseISO, isBefore, isAfter } from "date-fns"
import { ArrowLeft, Vote, MapPin, Calendar, Clock, Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { jwtDecode } from "jwt-decode";
import AppHeader from "@/components/AppHeader"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { getValidAccessToken } from "../utils/tokenHelper";
import { toast } from "sonner";
import useMeta from "../hooks/useMeta";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import useAxios from '../hooks/useAxios';
import axios from "axios";

const getElectionColors = (type) => {
  switch (type) {
    case "Presidential":
      return {
        border: "border-l-purple-500",
        bg: "bg-purple-50 dark:bg-purple-950/20",
      }
    case "Vice Presidential":
      return {
        border: "border-l-blue-500",
        bg: "bg-blue-50 dark:bg-blue-950/20",
      }
    case "Secretary":
      return {
        border: "border-l-green-500",
        bg: "bg-green-50 dark:bg-green-950/20",
      }
    default:
      return {
        border: "border-l-gray-500",
        bg: "bg-gray-50 dark:bg-gray-950/20",
      }
  }
}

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

const getStatusBadge = (status) => {
  switch (status) {
    case "Active":
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 flex items-center justify-center text-center">
          Active
        </Badge>
      )
    case "Ended":
      return (
        <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200 flex items-center justify-center text-center">
          Ended
        </Badge>
      )
    case "Upcoming":
      return (
        <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 flex items-center justify-center text-center">
          Upcoming
        </Badge>
      )
    default:
      return (
        <Badge variant="secondary" className="flex items-center justify-center text-center">
          {status}
        </Badge>
      )
  }
}


export default function VoterElectionDetails() {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  const [electionData, setElectionData] = useState(null)
  const [selectedCandidate, setSelectedCandidate] = useState(null)
  const [showVoteConfirmation, setShowVoteConfirmation] = useState(false)
  const [isVoting, setIsVoting] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const { id } = useParams();
  const navigate = useNavigate();
  const api = useAxios();

  const decoded = jwtDecode(localStorage.getItem("authTokens") ? JSON.parse(localStorage.getItem("authTokens")).access : "");


  useMeta({
    title: electionData ? `${electionData.election_type} Election Details` : 'Election Details',
    description: electionData ? `Details and candidates for the ${electionData.election_type} election.` : 'View details and candidates for this election.',
  });

  useEffect(() => {
    fetchElectionById();
  }, [id]);

  const fetchElectionById = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/api/elections/${id}/`);
      setElectionData(res.data);
    } catch (error) {
      console.error('Failed to fetch election:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        {/* Header Skeleton */}
        <div className="border-b border-border bg-background">
          <div className="flex h-16 items-center px-6">
            <Skeleton className="h-8 w-8 rounded-md mr-4" />
            <Skeleton className="h-6 w-32" />
            <div className="ml-auto flex items-center space-x-4">
              <Skeleton className="h-9 w-64" />
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </div>

        {/* Main Content Skeleton */}
        <main className="flex-1 space-y-6 p-6 max-w-7xl mx-auto w-full">
          {/* Back Button and View Results Skeleton */}
          <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-10 w-40" />
          </div>

          {/* Election Header Card Skeleton */}
          <Card className="border-l-4 border-l-purple-500 bg-purple-50 dark:bg-purple-950/20">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Election Details Grid Skeleton */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <Skeleton className="h-4 w-20 mb-1" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Voting Status Alert Skeleton */}
          <div className="border rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Skeleton className="h-4 w-4 mt-0.5" />
              <div className="flex-1">
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </div>

          {/* Candidates Section Skeleton */}
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-2/3" />
            </CardHeader>
            <CardContent>
              {/* Candidates Grid Skeleton */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Card key={i} className="h-full">
                    <CardContent className="p-6 flex flex-col h-full">
                      {/* Avatar and Name Skeleton */}
                      <div className="text-center mb-4">
                        <Skeleton className="h-30 w-30 rounded-full mx-auto mb-3" />
                        <Skeleton className="h-6 w-32 mx-auto mb-1" />
                        <Skeleton className="h-5 w-24 mx-auto mb-2" />
                      </div>

                      {/* Bio Skeleton */}
                      <div className="space-y-2 mb-4 flex-1">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>

                      {/* Vote Button Skeleton */}
                      <Skeleton className="h-10 w-full mt-auto" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  if (!isLoading && !electionData) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <AppHeader searchPlaceholder="Search elections..." searchValue={searchTerm} onSearchChange={setSearchTerm} />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-2">Election Not Found</h1>
            <p className="text-muted-foreground mb-4">The election you're looking for doesn't exist.</p>
            <Button onClick={() => navigate("/home")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Elections
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const handleVoteClick = (candidateId) => {
    setSelectedCandidate(candidateId)
    setShowVoteConfirmation(true)
  }

  const confirmVote = async () => {
    setIsVoting(true);
    try {
      const tokens = await getValidAccessToken();
      if (!tokens?.access) return;

      await axios.post(`${apiUrl}/api/votes/`, {
        election: electionData.id,
        candidate: selectedCandidate,
      },
        {
          headers: {
            Authorization: `JWT ${tokens.access}`,
          },
        }
      );
      toast.success('Your vote has been submitted successfully!');
      setSelectedCandidate(null);
      setShowVoteConfirmation(false);
      // Optionally, refetch election data or update state
    } catch (error) {
      // Optionally, handle error (show error message)
      console.error('Failed to submit vote:', error);
      let errorMsg = "An error occurred";
      const data = error.response?.data;
      if (typeof data === "string") {
        errorMsg = data;
      } else if (Array.isArray(data)) {
        errorMsg = data.join("\n");
      } else if (typeof data === "object" && data !== null) {
        if (typeof data.detail === "string") {
          errorMsg = data.detail;
        } else {
          // If the first value is an array, join its messages
          const firstVal = Object.values(data)[0];
          if (Array.isArray(firstVal)) {
            errorMsg = firstVal.join("\n");
          } else if (typeof firstVal === "string") {
            errorMsg = firstVal;
          }
        }
      }
      toast.error(errorMsg);
    } finally {
      setIsVoting(false);
    }
  }

  const selectedCandidateData = electionData && electionData.candidates
    ? electionData.candidates.find((c) => c.id === selectedCandidate)
    : null

  function getElectionStatus(startDate, endDate) {
    const now = new Date()
    const start = parseISO(startDate)   // full date+time
    const end = parseISO(endDate)       // full date+time

    if (isAfter(start, now)) {
      return "Upcoming"   // hasn't started yet
    }
    if (isBefore(end, now)) {
      return "Ended"  // already ended
    }
    return "Active"       // between start and end
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <AppHeader
        searchPlaceholder="Search elections..."
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        showSidebarTrigger={false}
      />

      {/* Main Content */}
      <main className="flex-1 space-y-6 p-6 max-w-7xl mx-auto w-full">
        {/* Back Button and View Results */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => navigate("/home")}
            className="bg-background text-foreground border-input hover:bg-accent hover:text-accent-foreground"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Elections
          </Button>

          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => {
              // Use date-fns isBefore for end date check
              const now = new Date();
              const end = parseISO(electionData.end_date);
              if (isBefore(end, now) || decoded.role === 'admin') {
                navigate(`/elections/${electionData.id}/results`);
              } else {
                toast.warning("Election results are not available until the election ends.");
              }
            }}
          >
            View Results
          </Button>
        </div>

        {/* Election Header */}
        <Card className={`${getElectionColors(electionData.election_type).border} ${getElectionColors(electionData.election_type).bg} border-l-4 bg-card text-card-foreground`}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-2xl font-bold text-foreground">{format(electionData.start_date, "yyyy")} {electionData.election_type} Election</CardTitle>
                <p className="text-muted-foreground">
                  {electionData.election_type === "Presidential" && "Election to choose the next President of the Student Union."}
                  {electionData.election_type === "Vice Presidential" && "Election to select the next Vice President of the Student Union."}
                  {electionData.election_type === "Secretary" && "Election to appoint the next Secretary of the Student Union."}
                </p>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Badge variant="outline" className="bg-background text-foreground border-border">
                      {electionData.election_type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-foreground">All campuses</span>
                  </div>
                </div>
              </div>
              {getStatusBadge(getElectionStatus(electionData.start_date, electionData.end_date))}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Election Details */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              <div>
                <div className="flex items-center gap-1 text-muted-foreground mb-1">
                  <Calendar className="h-4 w-4" />
                  Start Date
                </div>
                <div className="font-medium text-foreground">{format(electionData.start_date, "dd/MM/yyyy hh:mm:ss a")}</div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-muted-foreground mb-1">
                  <Clock className="h-4 w-4" />
                  End Date
                </div>
                <div className="font-medium text-foreground">{format(electionData.end_date, "dd/MM/yyyy hh:mm:ss a")}</div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-muted-foreground mb-1">
                  <Users className="h-4 w-4" />
                  Candidates
                </div>
                <div className="font-medium text-foreground">{electionData.candidates.length}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Voting Status */}

        <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20">
          <Vote className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            <strong>Ready to Vote:</strong> You are eligible to vote in this election. Select a candidate below to
            cast your vote.
          </AlertDescription>
        </Alert>

        {/* Candidates Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-foreground">Candidates</CardTitle>
            <p className="text-muted-foreground">
              Click the vote button for your preferred candidate.
            </p>
          </CardHeader>
          <CardContent>

            {/* Voting View - Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {electionData.candidates.map((candidate) => (
                <Card
                  key={candidate.id}
                  className={`h-full transition-all duration-200 ${selectedCandidate === candidate.id
                    ? "ring-2 ring-primary bg-primary/5"
                    : "hover:shadow-md hover:bg-muted/30"
                    }`}
                >
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="text-center mb-4">
                      <Avatar className="h-30 w-30 mx-auto mb-3">
                        <AvatarImage src={candidate.photo} alt={candidate.name} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                          {candidate.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <h3 className="font-semibold text-foreground text-base mb-1">{candidate.name}</h3>
                      <Badge
                        className={`${getRoleColors(candidate.role_display).badge} text-center mb-2 mx-auto`}
                      >
                        {candidate.role_display}
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4 flex-1 text-center italic">"{candidate.campaign_slogan}"</p>

                    <Button
                      onClick={() => handleVoteClick(candidate.id)}
                      disabled={selectedCandidate !== null && selectedCandidate !== candidate.id}
                      className={`w-full mt-auto ${selectedCandidate === candidate.id
                        ? "bg-green-600 hover:bg-green-700 text-white"
                        : "bg-primary text-primary-foreground hover:bg-primary/90"
                        } dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <Vote className="mr-2 h-4 w-4" />
                      {selectedCandidate === candidate.id ? "Selected" : "Vote"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Vote Confirmation Dialog */}
      <Dialog open={showVoteConfirmation} onOpenChange={setShowVoteConfirmation}>
        <DialogContent className="bg-background text-foreground border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">Confirm Your Vote</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Please confirm your vote selection. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedCandidateData && (
            <div className="py-4">
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage
                        src={selectedCandidateData.photo || "/placeholder.svg"}
                        alt={selectedCandidateData.name}
                      />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {selectedCandidateData.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold text-foreground">{selectedCandidateData.name}</h4>
                      <Badge className={`${getRoleColors(selectedCandidateData.role_display).badge} mt-1`}>
                        {selectedCandidateData.role_display}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => { setShowVoteConfirmation(false); setSelectedCandidate(null); }}
              disabled={isVoting}
              className="bg-background text-foreground border-input hover:bg-accent hover:text-accent-foreground"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmVote}
              disabled={isVoting}
              className="bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
            >
              {isVoting ? (
                <span>
                  <svg className="animate-spin h-5 w-5 mr-2 inline-block text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                  </svg>
                  Submitting...
                </span>
              ) : (
                'Confirm Vote'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}