import { useState } from "react"
import { Pause, AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { toast } from "sonner";


export default function PauseElectionDialog({ open, onOpenChange, election }) {
  const [loading, setLoading] = useState(false)
  const [reason, setReason] = useState("")

  const handlePause = async () => {
    if (!election) return

    if (!reason.trim()) {
      toast.error("Please provide a reason for pausing the election.")
      return
    }

    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    toast.success(`${election.title} has been paused. Voting is temporarily suspended.`)

    setLoading(false)
    onOpenChange(false)
    setReason("")
  }

  if (!election) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] bg-background text-foreground border-border flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-orange-600 dark:text-orange-400">
            <Pause className="h-5 w-5" />
            Pause Election
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Temporarily suspend voting for this election. You can resume it later.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {/* Election Info */}
          <div className="p-4 bg-muted/50 border border-border rounded-lg">
            <h4 className="font-medium text-foreground">{election.title}</h4>
            <p className="text-sm text-muted-foreground mt-1">{election.description}</p>
            <div className="mt-3 space-y-1 text-sm">
              <p className="text-foreground">
                <span className="font-medium">Current Votes:</span> {election.totalVotes.toLocaleString()}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Turnout:</span> {election.turnoutRate.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Warning */}
          <Alert className="border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20">
            <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <AlertDescription className="text-orange-800 dark:text-orange-200">
              Pausing will immediately stop all voting activity. Voters will see a message that the election is
              temporarily suspended.
            </AlertDescription>
          </Alert>

          {/* Reason Input */}
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-foreground">
              Reason for pausing *
            </Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Technical maintenance, Security review, System update..."
              rows={3}
              className="bg-background text-foreground border-input placeholder:text-muted-foreground resize-none"
              required
            />
            <p className="text-xs text-muted-foreground">
              This reason will be displayed to voters and logged in the election history.
            </p>
          </div>

          {/* Impact Info */}
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
            <h5 className="font-medium text-blue-900 dark:text-blue-100 mb-1">What happens when paused:</h5>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>• Voting is immediately suspended</li>
              <li>• Voters see a "temporarily paused" message</li>
              <li>• Current votes are preserved</li>
              <li>• You can resume the election at any time</li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex-shrink-0 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false)
              setReason("")
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handlePause}
            disabled={loading || !reason.trim()}
            className="bg-orange-600 hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-700"
          >
            {loading ? "Pausing..." : "Pause Election"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
