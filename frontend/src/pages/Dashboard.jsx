import { useEffect, useState } from "react";
import { Users, Vote, Calendar, TrendingUp, UserCheck } from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "../components/ui/chart";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import DashboardLayout from "../components/DashboardLayout";
import useMeta from "../hooks/useMeta";
import useApi from '../hooks/useApi';
import { format } from 'date-fns';

const chartConfig = {
  votes: {
    label: "Votes",
    color: "#4f46e5",
  },
};

// Helper to generate random colors for the pie chart
const generateColor = () => `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`;


export default function Dashboard() {
  const { fetchCandidates, fetchElections, fetchVotes, fetchUsers, fetchElectionResults } = useApi();
  const [stats, setStats] = useState({
    candidates: 0,
    elections: 0,
    votes: 0,
    users: 0,
  });
  const [loading, setLoading] = useState(true);
  const [electionResultsData, setElectionResultsData] = useState([]);
  const [electionList, setElectionList] = useState([]);
  const [selectedElectionId, setSelectedElectionId] = useState(null);


  useMeta({
    title: "Dashboard",
    description: "Overview of the voting platform statistics and activity.",
  });


  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [candidates, elections, votes, users] = await Promise.all([
          fetchCandidates(),
          fetchElections(1),
          fetchVotes(),
          fetchUsers(),
        ]);
        setStats({
          candidates: candidates.count,
          elections: elections.count,
          votes: votes.count,
          users: users.count,
        });

        // Prepare election list for dropdown and set default for pie chart
        const availableElections = elections.results.filter(e => e.is_active || e.candidates.reduce((acc, c) => acc + c.votes, 0) > 0);
        setElectionList(availableElections);
        if (availableElections.length > 0) {
          setSelectedElectionId(availableElections[0].id);
        }


      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      }
      setLoading(false);
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!selectedElectionId) return;

    const loadElectionResults = async () => {
      try {
        const results = await fetchElectionResults(selectedElectionId);
        const processedData = results.results.map(candidate => ({
          name: candidate.candidate_name,
          value: candidate.votes,
          fill: generateColor(),
        })).sort((a, b) => b.value - a.value); // Sort by votes descending

        setElectionResultsData(processedData);
      } catch (error) {
        console.error(`Failed to load results for election ${selectedElectionId}:`, error);
        setElectionResultsData([]); // Clear data on error
      }
    };

    loadElectionResults();
  }, [selectedElectionId]);


  // Loading skeleton component
  function DashboardSkeleton() {
    return (
      <DashboardLayout>
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-6 w-24" />
        </div>

        {/* Stats Cards Skeleton */}
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-2" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Skeleton */}
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          {/* Bar Chart Skeleton */}
          <Card className="min-w-0">
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64" />
            </CardHeader>
            <CardContent className="p-6">
              <Skeleton className="h-[250px] sm:h-[300px] w-full" />
            </CardContent>
          </Card>

          {/* Pie Chart Skeleton */}
          <Card className="min-w-0">
            <CardHeader>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-72" />
            </CardHeader>
            <CardContent className="p-6">
              <Skeleton className="h-[250px] sm:h-[300px] w-full" />
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
                  <div className="flex-1 min-w-0 space-y-2">
                    <Skeleton className="h-4 w-64" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </DashboardLayout>
    )
  }
  // Show loading state
  if (loading) {
    return <DashboardSkeleton />
  }

  const selectedElection = electionList.find(e => e.id === selectedElectionId);
  const top5CandidatesData = electionResultsData.slice(0, 5).reverse();


  return (
    <DashboardLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your voting platform.
          </p>
        </div>
        <Badge variant="secondary" className="text-sm">
          Live Election
        </Badge>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidates</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.candidates}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Elections
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.elections}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Votes</CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.votes}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              All Registered Users
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.users}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Candidates by Vote Count</CardTitle>
            <CardDescription>
              Ranking of the top 5 candidates in the selected election.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ChartContainer
              config={chartConfig}
              className="h-[250px] sm:h-[300px] w-full"
            >
              {electionResultsData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={top5CandidatesData} // Show top 5
                    margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 10 }}
                      width={80}
                    />
                    <XAxis
                      type="number"
                      className="text-xs fill-muted-foreground"
                      tick={{ fontSize: 10 }}
                      allowDecimals={false}
                    />
                    <ChartTooltip
                      cursor={{ fill: 'rgba(0, 0, 0, 0.1)' }}
                      content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar
                      dataKey="value"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={40}
                    >
                      {top5CandidatesData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No results to display.
                </div>
              )}
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Election Results Distribution</CardTitle>
                <CardDescription>
                  {selectedElection ? `Vote distribution for the ${selectedElection.election_type} election` : "Select an election to view results"}
                </CardDescription>
              </div>
              <Select value={selectedElectionId || ''} onValueChange={setSelectedElectionId}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Select Election" />
                </SelectTrigger>
                <SelectContent>
                  {electionList.length > 0 ? (
                    electionList.map(election => (
                      <SelectItem key={election.id} value={election.id}>
                        {election.election_type} {format(new Date(election.start_date), 'yyyy')}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>No elections available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ChartContainer
              config={chartConfig}
              className="h-[250px] sm:h-[300px] w-full"
            >
              {electionResultsData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                    <Pie
                      data={electionResultsData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      nameKey="name"
                    >
                      {electionResultsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={<ChartTooltipContent indicator="dot" nameKey="name" />}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "10px" }}
                      iconSize={6}
                      layout="horizontal"
                      align="center"
                      verticalAlign="bottom"
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No data to display for this election.
                </div>
              )}
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Latest voting activities and system updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 flex-shrink-0">
                <Vote className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">
                  New vote cast in Presidential Election
                </p>
                <p className="text-xs text-muted-foreground">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 dark:bg-green-900 flex-shrink-0">
                <UserCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">New user registered</p>
                <p className="text-xs text-muted-foreground">5 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900 flex-shrink-0">
                <Calendar className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">
                  Election "City Council 2024" started
                </p>
                <p className="text-xs text-muted-foreground">1 hour ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
