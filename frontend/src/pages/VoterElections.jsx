import { useState, useEffect } from "react"
import { format, parseISO, isBefore, isAfter } from "date-fns"
import { Filter, Calendar, MapPin, Users, Clock, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import AppHeader from "@/components/AppHeader"
import useApi from "../hooks/useApi";
import useMeta from "../hooks/useMeta";
import { useNavigate } from "react-router";

// Color schemes for different election types
const getElectionColors = (type) => {
  switch (type) {
    case "Presidential":
      return {
        border: "border-l-purple-500",
        bg: "bg-purple-50 dark:bg-purple-950/20",
        badge: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
      }
    case "Vice Presidential":
      return {
        border: "border-l-blue-500",
        bg: "bg-blue-50 dark:bg-blue-950/20",
        badge: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      }
    case "Secretary":
      return {
        border: "border-l-green-500",
        bg: "bg-green-50 dark:bg-green-950/20",
        badge: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      }
    default:
      return {
        border: "border-l-gray-500",
        bg: "bg-gray-50 dark:bg-gray-950/20",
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

const LoadingSkeleton = () => {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header Skeleton */}
      <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <div className="flex flex-1 items-center gap-2 px-4">
          <Skeleton className="h-8 flex-1 max-w-sm" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>

      {/* Main Content Skeleton */}
      <main className="flex-1 space-y-6 p-6 max-w-7xl mx-auto w-full">
        {/* Page Header */}
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>

        {/* Alert Skeleton */}
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-3">
              <Skeleton className="h-4 w-4 mt-0.5" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Skeleton className="h-10 w-45" />
        </div>


        {/* Elections Grid Skeleton */}
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={j} className="space-y-1">
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}

export default function VoterElections() {
  const { fetchElections } = useApi();
  const [isLoading, setIsLoading] = useState(true)
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [searchTerm, setSearchTerm] = useState("")
  const [elections, setElections] = useState([])
  const [typeFilter, setTypeFilter] = useState("all")
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const navigate = useNavigate();

  useMeta({
    title: "VoteApp | Elections",
    description: "Participate in secure and private elections. View upcoming, active, and past elections.",
  });

  useEffect(() => {
    const getElections = async () => {
      setIsLoading(true);
      setElections([]); // Reset elections on filter change
      try {
        const filters = {};
        if (typeFilter !== 'all') filters.election_type = typeFilter;

        const data = await fetchElections(1, filters);
        setElections(data.results);
        setHasMore(data.next !== null);
        setPage(1);
      } catch (error) {
        console.error("Error fetching elections:", error);
      } finally {
        setIsLoading(false);
      }
    };

    getElections();
  }, [typeFilter]);

  const handleLoadMore = async () => {
    if (!hasMore || isFetchingMore) return;

    setIsFetchingMore(true);
    const nextPage = page + 1;
    try {
      const filters = {};
      if (typeFilter !== 'all') filters.election_type = typeFilter;

      const data = await fetchElections(nextPage, filters);
      setElections((prevElections) => [...prevElections, ...data.results]);
      setHasMore(data.next !== null);
      setPage(nextPage);
    } catch (error) {
      console.error("Error fetching more elections:", error);
    } finally {
      setIsFetchingMore(false);
    }
  };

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

  if (isLoading) {
    return <LoadingSkeleton />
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
        {/* Page Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Available Elections</h1>
          <p className="text-muted-foreground">
            View and participate in available elections. Your vote is private and secure.
          </p>
        </div>

        {/* Important Notice */}
        <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20">
          <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <AlertDescription className="text-blue-800 dark:text-blue-200">
            <strong>Important:</strong> Your voting history is private and secure. Only you can see your voting record.
            Make sure you are eligible to vote in each election before participating.
          </AlertDescription>
        </Alert>

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end">
          <div className="flex gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-45 bg-background text-foreground border-input">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Election Type" />
              </SelectTrigger>
              <SelectContent className="bg-background border-border">
                <SelectItem value="all" className="text-foreground hover:bg-accent">
                  All Types
                </SelectItem>
                <SelectItem value="PR" className="text-foreground hover:bg-accent">
                  Presidential
                </SelectItem>
                <SelectItem value="VP" className="text-foreground hover:bg-accent">
                  Vice Presidential
                </SelectItem>
                <SelectItem value="SC" className="text-foreground hover:bg-accent">
                  Secretary
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Elections Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {elections.length > 0 ? (
            elections.map((election) => {
              const colors = getElectionColors(election.election_type)
              return (
                <Card
                  key={election.id}
                  className={`${colors.border} ${colors.bg} border-l-4 bg-card text-card-foreground`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg font-semibold text-foreground">{format(election.start_date, "yyyy")} {election.election_type} Election</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {election.election_type === "Presidential" && "Election to choose the next President of the Student Union."}
                          {election.election_type === "Vice Presidential" && "Election to select the next Vice President of the Student Union."}
                          {election.election_type === "Secretary" && "Election to appoint the next Secretary of the Student Union."}
                        </p>
                      </div>
                      <div className="flex flex-col gap-2">
                        {getStatusBadge(getElectionStatus(election.start_date, election.end_date))}
                        <Badge className={`${colors.badge} flex items-center justify-center text-center`}>
                          {election.election_type}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Election Details */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">All campuses</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{election.candidates.length} candidates</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{format(election.start_date, "dd/MM/yyyy hh:mm:ss a")}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">Ends {format(election.end_date, "dd/MM/yyyy hh:mm:ss a")}</span>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="pt-2">
                      <Button
                        onClick={() => navigate(`/elections/${election.id}`)}
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
                      >
                        View Details & Vote
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
                <Calendar className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No Elections Found</h3>
              <p className="text-muted-foreground">
                No elections match your current search criteria. Try adjusting your filters.
              </p>
            </div>
          )}
        </div>

        
        {/* Load More Button */}
        {hasMore && (
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleLoadMore}
              variant="outline"
              className="bg-background text-foreground hover:bg-accent hover:text-accent-foreground"
              disabled={isFetchingMore}
            >
              {isFetchingMore ? "Loading..." : "Load More Elections"}
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
