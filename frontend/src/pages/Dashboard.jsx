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
import { ChartContainer, ChartTooltip } from "../components/ui/chart";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import DashboardLayout from "../components/DashboardLayout";
import useApi from '../hooks/useApi';

const barChartData = [
  { month: "Jan", votes: 1200 },
  { month: "Feb", votes: 1900 },
  { month: "Mar", votes: 2400 },
  { month: "Apr", votes: 1800 },
  { month: "May", votes: 2800 },
  { month: "Jun", votes: 3200 },
];

const pieChartData = [
  { name: "Candidate A", value: 45, fill: "#0088FE" },
  { name: "Candidate B", value: 30, fill: "#00C49F" },
  { name: "Candidate C", value: 15, fill: "#FFBB28" },
  { name: "Candidate D", value: 10, fill: "#FF8042" },
];

const chartConfig = {
  votes: {
    label: "Votes",
    // color: getComputedStyle(document.documentElement)
    //   .getPropertyValue('--chart-1')
    //   .trim(),
    color: "#4f46e5",
  },
};

export default function Dashboard() {
  const { fetchCandidates, fetchElections, fetchVotes, fetchUsers, fetchActiveCandidates } = useApi();
  const [stats, setStats] = useState({
    candidates: 0,
    activeCandidates: 0,
    elections: 0,
    votes: 0,
    users: 0,
  });
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [candidates, activeCandidates, elections, votes, users] = await Promise.all([
          fetchCandidates(),
          fetchActiveCandidates(),
          fetchElections(),
          fetchVotes(),
          fetchUsers(),
        ]);
        setStats({
          candidates: candidates.count,
          activeCandidates: activeCandidates.count,
          elections: elections.count,
          votes: votes.count,
          users: users.count,

        });
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      }
      setLoading(false);
    };

    loadData();
  }, []);


  // Loading skeleton component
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
              <Skeleton className="h-3 w-32" />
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
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">{stats.activeCandidates}</span> active candidates
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Elections
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.elections}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-blue-600">2</span> ending this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Votes</CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.votes}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+20.1%</span> from last election
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Registered Users
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.users}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12.5%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Voting Activity</CardTitle>
            <CardDescription>
              Total votes cast per month over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ChartContainer
              config={chartConfig}
              className="h-[250px] sm:h-[300px] w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barChartData}
                  margin={{ top: 20, right: 10, left: 10, bottom: 10 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-muted"
                  />
                  <XAxis
                    dataKey="month"
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 10 }}
                    interval={0}
                  />
                  <YAxis
                    className="text-xs fill-muted-foreground"
                    tick={{ fontSize: 10 }}
                    width={40}
                  />
                  <ChartTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-lg border bg-background p-3 shadow-md">
                            <div className="grid gap-2">
                              <div className="flex flex-col">
                                <span className="text-[0.70rem] uppercase text-muted-foreground">
                                  Month
                                </span>
                                <span className="font-bold text-foreground">
                                  {label}
                                </span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[0.70rem] uppercase text-muted-foreground">
                                  Total Votes
                                </span>
                                <span className="font-bold text-foreground">
                                  {payload[0].value?.toLocaleString()}
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {payload[0].value > 2000
                                  ? "Above average month"
                                  : "Below average month"}
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar
                    dataKey="votes"
                    fill={chartConfig.votes.color}
                    // fill="var(--color-votes)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={60}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Current Election Results</CardTitle>
            <CardDescription>
              Vote distribution for the ongoing presidential election
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ChartContainer
              config={chartConfig}
              className="h-[250px] sm:h-[300px] w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-lg border bg-background p-2 shadow-sm">
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col">
                                <span className="text-[0.70rem] uppercase text-muted-foreground">
                                  Candidate
                                </span>
                                <span className="font-bold text-muted-foreground">
                                  {payload[0].payload.name}
                                </span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[0.70rem] uppercase text-muted-foreground">
                                  Votes
                                </span>
                                <span className="font-bold">
                                  {payload[0].value}%
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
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
