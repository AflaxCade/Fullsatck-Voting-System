import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, MapPin, Users, Trophy, TrendingUp, ShieldAlert } from "lucide-react"
import { format, parseISO, isBefore, isAfter } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import AppHeader from "@/components/AppHeader"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import useMeta from "../hooks/useMeta";
import useAxios from '../hooks/useAxios';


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


export default function ElectionResults() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [electionResults, setElectionResults] = useState(null)
    const api = useAxios();

    useMeta({
        title: electionResults ? `${electionResults.election} Election Results` : 'Election Results',
        description: electionResults ? `View the results for the ${electionResults.election} election.` : 'View the results for this election.',
    });

    useEffect(() => {
        fetchElectionResult();
    }, [id])

    const fetchElectionResult = async () => {
        setIsLoading(true);
        try {
            const res = await api.get(`/api/elections/${id}/results/`);
            setElectionResults(res.data);
        } catch (error) {
            console.error("Error fetching election results:", error);
            if (error.response) {
                if (error.response.status === 404) {
                    setError("404");
                } else if (error.response.status === 403) {
                    setError("403");
                }
            } else {
                setError("404");
            }
        } finally {
            setIsLoading(false);
        }

    }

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
                    {/* Navigation Skeleton */}
                    <div className="flex items-center justify-between">
                        <Skeleton className="h-10 w-40" />
                        <Skeleton className="h-10 w-32" />
                    </div>

                    <Card>
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div className="space-y-3 flex-1">
                                    {/* Title with icon */}
                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-6 w-6" />
                                        <Skeleton className="h-8 w-3/4" />
                                    </div>
                                    {/* Description */}
                                    <Skeleton className="h-4 w-full" />
                                    {/* Badges and metadata */}
                                    <div className="flex items-center gap-4">
                                        <Skeleton className="h-6 w-24" />
                                        <div className="flex items-center gap-2">
                                            <Skeleton className="h-4 w-4" />
                                            <Skeleton className="h-4 w-32" />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Skeleton className="h-4 w-4" />
                                            <Skeleton className="h-4 w-40" />
                                        </div>
                                    </div>
                                </div>
                                {/* Status badge */}
                                <Skeleton className="h-6 w-20" />
                            </div>
                        </CardHeader>
                    </Card>

                    {/* Winner Announcement Skeleton */}
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center gap-4">
                                <Skeleton className="h-8 w-8" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-5 w-32" />
                                    <Skeleton className="h-4 w-96" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Detailed Results Skeleton */}
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-6 w-48" />
                            <Skeleton className="h-4 w-full" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <Card key={i}>
                                    <CardContent className="p-6">
                                        <div className="flex items-center gap-4">
                                            <Skeleton className="h-16 w-16 rounded-full" />
                                            <div className="flex-1">
                                                <Skeleton className="h-6 w-48 mb-2" />
                                                <Skeleton className="h-4 w-32 mb-2" />
                                                <Skeleton className="h-2 w-full" />
                                            </div>
                                            <div className="text-right">
                                                <Skeleton className="h-6 w-20 mb-1" />
                                                <Skeleton className="h-4 w-16" />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </CardContent>
                    </Card>
                </main>
            </div>
        )
    }

    if (error === "403") {
        return (
            <div className="flex flex-col min-h-screen bg-background">
                <AppHeader
                    searchPlaceholder="Search elections..."
                    searchValue={searchTerm}
                    onSearchChange={setSearchTerm}
                    showSidebarTrigger={false}
                />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center max-w-md">
                        <div className="mb-4 flex justify-center">
                            <div className="rounded-full bg-red-100 dark:bg-red-900/20 p-4">
                                <ShieldAlert className="h-12 w-12 text-red-600 dark:text-red-400" />
                            </div>
                        </div>
                        <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
                        <p className="text-muted-foreground mb-6">
                            Sorry, you are unable to view this election results at this time. The results may not be available until the election has ended, or you may require additional access rights.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button onClick={() => navigate(`/elections/${id}`)} variant="default">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Go Back
                            </Button>
                            <Button onClick={() => navigate("/home")} variant="outline">
                                Go to Elections
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!isLoading && error === "404" && !electionResults) {
        return (
            <div className="flex flex-col min-h-screen bg-background">
                <AppHeader searchPlaceholder="Search elections..." searchValue={searchTerm} onSearchChange={setSearchTerm} />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <h1 className="text-2xl font-bold text-foreground mb-2">Election Not Found</h1>
                        <p className="text-muted-foreground mb-4">The election results you're looking for don't exist.</p>
                        <Button onClick={() => navigate("/home")}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Elections
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    const colors = getElectionColors(electionResults.election)

    const winner = electionResults.results[0];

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
                {/* Navigation */}
                <div className="flex items-center justify-between">
                    <Button
                        variant="outline"
                        onClick={() => navigate(`/elections/${id}`)}
                        className="bg-background text-foreground border-input hover:bg-accent hover:text-accent-foreground"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Election
                    </Button>

                    <Button
                        variant="outline"
                        onClick={() => navigate("/home")}
                        className="bg-background text-foreground border-input hover:bg-accent hover:text-accent-foreground"
                    >
                        All Elections
                    </Button>
                </div>

                {/* Election Header */}
                <Card className={`${colors.border} ${colors.bg} border-l-4 bg-card text-card-foreground`}>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div className="space-y-2">
                                <CardTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
                                    <TrendingUp className="h-6 w-6" />
                                    {format(electionResults.start_date, "yyyy")} {electionResults.election} Election
                                </CardTitle>
                                <p className="text-muted-foreground">
                                    {electionResults.election === "Presidential" && "Official results for the Presidential election. See who has been elected as the next President of the Student Union."}
                                    {electionResults.election === "Vice Presidential" && "Official results for the Vice Presidential election. Discover the next Vice President of the Student Union."}
                                    {electionResults.election === "Secretary" && "Official results for the Secretary election. Find out who will serve as the next Secretary of the Student Union."}
                                </p>
                                <div className="flex items-center gap-4 text-sm">
                                    <Badge variant="outline" className="bg-background text-foreground border-border">
                                        {electionResults.election}
                                    </Badge>
                                    <div className="flex items-center gap-1">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-foreground">All campuses</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-foreground">{electionResults.total_votes} votes cast</span>
                                    </div>
                                </div>
                            </div>
                            {getStatusBadge(getElectionStatus(electionResults.start_date, electionResults.end_date))}
                        </div>
                    </CardHeader>
                </Card>

                {/* Winner Announcement */}
                <Card className="border-l-4 border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
                    <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                            <Trophy className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                            <div>
                                <h3 className="text-lg font-semibold text-foreground">Current Leader</h3>
                                <p className="text-muted-foreground">
                                    <span className="font-medium text-foreground">{winner.candidate_name}</span> ({winner.role}) is leading with{" "}
                                    <span className="font-medium text-foreground">{winner.percentage}%</span> of the votes
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Detailed Results */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl font-semibold text-foreground">Detailed Results</CardTitle>
                        <p className="text-muted-foreground">Results showing vote counts and percentages for all candidates</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {electionResults.results.map((candidate, index) => (
                            <Card
                                key={candidate.id}
                                className={`${index === 0 ? "ring-2 ring-yellow-500 bg-yellow-50 dark:bg-yellow-950/20" : "bg-muted/50"}`}
                            >
                                <CardContent className="p-6">
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                        <div className="flex items-center gap-3">
                                            {index === 0 && <Trophy className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />}
                                            <span className="text-2xl font-bold text-muted-foreground">#{index + 1}</span>
                                            <Avatar className="h-16 w-16">
                                                <AvatarImage src={candidate.photo || "/placeholder.svg"} alt={candidate.candidate_name} />
                                                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                                                    {candidate.candidate_name
                                                        .split(" ")
                                                        .map((n) => n[0])
                                                        .join("")}
                                                </AvatarFallback>
                                            </Avatar>
                                        </div>

                                        <div className="flex-1 w-full sm:w-auto">
                                            <h4 className="text-lg font-semibold text-foreground">{candidate.candidate_name}</h4>
                                            <Badge className={`${getRoleColors(candidate.role).badge} mb-2`}>{candidate.role}</Badge>
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-muted-foreground">Votes</span>
                                                    <span className="font-medium text-foreground">
                                                        {candidate.votes.toLocaleString()} ({candidate.percentage}%)
                                                    </span>
                                                </div>
                                                <Progress value={candidate.percentage} className="h-3" />
                                            </div>
                                        </div>

                                        <div className="text-left sm:text-right w-full sm:w-auto">
                                            <div className="text-2xl font-bold text-foreground">{candidate.percentage}%</div>
                                            <div className="text-sm text-muted-foreground">{candidate.votes.toLocaleString()} votes</div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
