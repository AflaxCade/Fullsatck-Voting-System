import { useState } from "react"
import { Play, AlertTriangle, CheckCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner";


export default function StartElectionDialog({ open, onOpenChange, election }) {
  const [loading, setLoading] = useState(false)
  const [confirmChecks, setConfirmChecks] = useState({
    candidatesReady: false,
    votersNotified: false,
    systemTested: false,
    understand: false,
  })

  const handleStart = async () => {
    if (!election) return

    const allChecked = Object.values(confirmChecks).every(Boolean)
    if (!allChecked) {
      toast.error("Please complete all checklist items before starting the election.")
      return
    }

    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    toast.success(`${election.title} has been successfully started!`)

    setLoading(false)
    onOpenChange(false)
    setConfirmChecks({
      candidatesReady: false,
      votersNotified: false,
      systemTested: false,
      title: "Election Started",
      description: `${election.title} is now active and accepting votes.`,
    })

    setLoading(false)
    onOpenChange(false)
    setConfirmChecks({
      candidatesReady: false,
      votersNotified: false,
      systemTested: false,
      understand: false,
    })
  }

  const handleCheckChange = (key, checked) => {
    setConfirmChecks((prev) => ({ ...prev, [key]: !!checked }))
  }

  if (!election) return null

  const allChecked = Object.values(confirmChecks).every(Boolean)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-background text-foreground border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
            <Play className="h-5 w-5" />
            Start Election
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            You are about to start the election. Please review the checklist below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Election Info */}
          <div className="p-4 bg-muted/50 border border-border rounded-lg">
            <h4 className="font-medium text-foreground">{election.title}</h4>
            <p className="text-sm text-muted-foreground mt-1">{election.description}</p>
            <div className="mt-3 space-y-1 text-sm">
              <p className="text-foreground">
                <span className="font-medium">Type:</span> {election.type}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Candidates:</span> {election.totalCandidates}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Eligible Voters:</span> {election.eligibleVoters.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Pre-start Checklist */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Pre-Start Checklist</h4>

            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="candidates"
                  checked={confirmChecks.candidatesReady}
                  onCheckedChange={(checked) => handleCheckChange("candidatesReady", !!checked)}
                />
                <div className="space-y-1">
                  <label htmlFor="candidates" className="text-sm font-medium cursor-pointer text-foreground">
                    All candidates are confirmed and ready
                  </label>
                  <p className="text-xs text-muted-foreground">Candidate profiles and information are complete</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Checkbox
                  id="voters"
                  checked={confirmChecks.votersNotified}
                  onCheckedChange={(checked) => handleCheckChange("votersNotified", !!checked)}
                />
                <div className="space-y-1">
                  <label htmlFor="voters" className="text-sm font-medium cursor-pointer text-foreground">
                    Eligible voters have been notified
                  </label>
                  <p className="text-xs text-muted-foreground">Voting instructions and access details sent</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Checkbox
                  id="system"
                  checked={confirmChecks.systemTested}
                  onCheckedChange={(checked) => handleCheckChange("systemTested", !!checked)}
                />
                <div className="space-y-1">
                  <label htmlFor="system" className="text-sm font-medium cursor-pointer text-foreground">
                    Voting system has been tested
                  </label>
                  <p className="text-xs text-muted-foreground">All technical components are working properly</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Checkbox
                  id="understand"
                  checked={confirmChecks.understand}
                  onCheckedChange={(checked) => handleCheckChange("understand", !!checked)}
                />
                <div className="space-y-1">
                  <label htmlFor="understand" className="text-sm font-medium cursor-pointer text-foreground">
                    I understand this action cannot be undone
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Once started, the election cannot be reverted to draft
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Warning */}
          <Alert className="border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20">
            <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            <AlertDescription className="text-yellow-800 dark:text-yellow-200">
              Once started, the election will be live and voters can begin casting their votes immediately.
            </AlertDescription>
          </Alert>

          {allChecked && (
            <Alert className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20">
              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                All requirements met. Ready to start the election.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false)
              setConfirmChecks({
                candidatesReady: false,
                votersNotified: false,
                systemTested: false,
                understand: false,
              })
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleStart}
            disabled={loading || !allChecked}
            className="bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700"
          >
            {loading ? "Starting..." : "Start Election"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
