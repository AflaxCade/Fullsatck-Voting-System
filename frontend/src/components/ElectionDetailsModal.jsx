import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Calendar, Settings, BarChart3 } from "lucide-react"
import { format, parseISO, isBefore, isAfter } from "date-fns"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"


export default function ElectionDetailsModal({ open, onOpenChange, election }) {
  if (!election) return null

  function getElectionStatus(election) {
    const now = new Date();
    const start = parseISO(election.start_date);
    const end = parseISO(election.end_date);

    if (isAfter(start, now)) {
      return "Upcoming"
    }
    if (isBefore(end, now)) {
      return "Ended"
    }
    return "Active"
  }

  const status = getElectionStatus(election);
  const totalVotes = election.candidates.reduce((acc, c) => acc + c.votes, 0);


  const getStatusBadge = (status) => {
    switch (status) {
      case "Active":
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Active</Badge>
      case "Ended":
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Ended</Badge>
      case "Upcoming":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">Upcoming</Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getElectionColors = (type) => {
    switch (type) {
      case "Presidential":
        return {
          badge: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
        }
      case "Vice Presidential":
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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background text-foreground border-border">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl text-foreground">{election.election_type} Election</DialogTitle>
              <DialogDescription className="mt-2 text-muted-foreground">
                Created on {format(parseISO(election.created_at), "PPP")}
              </DialogDescription>
            </div>
            {getStatusBadge(status)}
          </div>
        </DialogHeader>

        <div className="space-y-6">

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
                      <span className="font-medium">Start:</span> {format(parseISO(election.start_date), "PPP 'at' p")}
                    </p>
                    <p className="text-sm text-foreground">
                      <span className="font-medium">End:</span> {format(parseISO(election.end_date), "PPP 'at' p")}
                    </p>
                  </div>
                </div>
              </div>

              <Separator className="bg-border" />

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className={getElectionColors(election.election_type).badge}>
                    {election.election_type}
                  </Badge>
                  <span className="text-sm text-muted-foreground">Election Type</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Results */}
          {status === "Active" || status === "Ended" ? (
            <Card className="bg-card text-card-foreground border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <BarChart3 className="h-5 w-5" />
                  Results
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  {status === "Active" ? `Live results - ${totalVotes.toLocaleString()} total votes` : `Final results - ${totalVotes.toLocaleString()} total votes`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {election.candidates.sort((a, b) => b.votes - a.votes).map((candidate) => {
                    const percentage = totalVotes > 0 ? (candidate.votes / totalVotes) * 100 : 0;
                    return (
                      <div key={candidate.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={candidate.photo} alt={candidate.name} />
                              <AvatarFallback>{candidate.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <span className="font-medium text-foreground">{candidate.name}</span>
                              <p className="text-sm text-muted-foreground">{candidate.campaign_slogan}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium text-foreground">{candidate.votes.toLocaleString()} votes</div>
                            <div className="text-sm text-muted-foreground">{percentage.toFixed(1)}%</div>
                          </div>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-card text-card-foreground border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                  <BarChart3 className="h-5 w-5" />
                  Candidates
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                  There are {election.candidates.length} candidates in this election.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {election.candidates.map((candidate) => (
                    <div key={candidate.id} className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={candidate.photo} alt={candidate.name} />
                        <AvatarFallback>{candidate.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <span className="font-medium text-foreground">{candidate.name}</span>
                        <p className="text-sm text-muted-foreground">{candidate.campaign_slogan}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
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
