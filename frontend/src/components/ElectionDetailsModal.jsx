import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Calendar, Users, Vote, Clock, User, Settings, BarChart3, TrendingUp } from "lucide-react"
import { format } from "date-fns"


export default function ElectionDetailsModal({ open, onOpenChange, election }) {
  if (!election) return null

  const getStatusBadge = (status) => {
    switch (status) {
      case "Active":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Active</Badge>
      case "Completed":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Completed</Badge>
      case "Scheduled":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">Scheduled</Badge>
        )
      case "Draft":
        return <Badge variant="secondary">Draft</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const mockCandidates = [
    { name: "John Smith", votes: 8420, percentage: 54.6 },
    { name: "Sarah Johnson", votes: 4230, percentage: 27.4 },
    { name: "Mike Davis", votes: 2100, percentage: 13.6 },
    { name: "Lisa Wilson", votes: 670, percentage: 4.4 },
  ]

  const mockRecentActivity = [
    { time: "2 hours ago", action: "Vote cast by user #12345", type: "vote" },
    { time: "4 hours ago", action: "Candidate John Smith updated profile", type: "update" },
    { time: "6 hours ago", action: "100 votes cast in the last hour", type: "milestone" },
    { time: "1 day ago", action: "Election monitoring started", type: "system" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background text-foreground border-border">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl text-foreground">{election.title}</DialogTitle>
              <DialogDescription className="mt-2 text-muted-foreground">{election.description}</DialogDescription>
            </div>
            {getStatusBadge(election.status)}
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-card text-card-foreground border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground">Total Votes</CardTitle>
                <Vote className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{election.totalVotes.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600 dark:text-green-400">+234</span> in last hour
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card text-card-foreground border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground">Turnout Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{election.turnoutRate.toFixed(1)}%</div>
                <Progress value={election.turnoutRate} className="mt-2" />
              </CardContent>
            </Card>

            <Card className="bg-card text-card-foreground border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground">Candidates</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{election.totalCandidates}</div>
                <p className="text-xs text-muted-foreground">Running for office</p>
              </CardContent>
            </Card>

            <Card className="bg-card text-card-foreground border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-foreground">Eligible Voters</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{election.eligibleVoters.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Registered voters</p>
              </CardContent>
            </Card>
          </div>

          {/* Election Information */}
          <Card className="bg-card text-card-foreground border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Settings className="h-5 w-5" />
                Election Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">Election Period</span>
                  </div>
                  <div className="ml-6 space-y-1">
                    <p className="text-sm text-foreground">
                      <span className="font-medium">Start:</span> {format(election.startDate, "PPP 'at' p")}
                    </p>
                    <p className="text-sm text-foreground">
                      <span className="font-medium">End:</span> {format(election.endDate, "PPP 'at' p")}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">Created By</span>
                  </div>
                  <div className="ml-6 space-y-1">
                    <p className="text-sm text-foreground">{election.createdBy}</p>
                    <p className="text-xs text-muted-foreground">{format(election.createdAt, "PPP 'at' p")}</p>
                  </div>
                </div>
              </div>

              <Separator className="bg-border" />

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="border-border text-foreground">
                    {election.type}
                  </Badge>
                  <span className="text-sm text-muted-foreground">Election Type</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Results */}
          {election.status === "Active" || election.status === "Completed" ? (
            <Card className="bg-card text-card-foreground border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <BarChart3 className="h-5 w-5" />
                  Current Results
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  {election.status === "Active" ? "Live results (updates every 5 minutes)" : "Final results"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockCandidates.map((candidate, index) => (
                    <div key={candidate.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-medium text-sm">
                            {index + 1}
                          </div>
                          <span className="font-medium text-foreground">{candidate.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-foreground">{candidate.votes.toLocaleString()} votes</div>
                          <div className="text-sm text-muted-foreground">{candidate.percentage}%</div>
                        </div>
                      </div>
                      <Progress value={candidate.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : null}

          {/* Recent Activity */}
          <Card className="bg-card text-card-foreground border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Clock className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockRecentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-2 h-2 rounded-full bg-primary mt-2" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm text-foreground">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button>Export Report</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
