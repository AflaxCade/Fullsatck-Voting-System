import { useState } from "react"
import { AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { toast } from "sonner";


export default function DeleteElectionDialog({ open, onOpenChange, election }) {
  const [loading, setLoading] = useState(false)
  const [confirmText, setConfirmText] = useState("")

  const handleDelete = async () => {
    if (!election) return

    if (confirmText !== "DELETE") {
      toast.error("Please type 'DELETE' to confirm.")
      return
    }

    setLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000))

    toast.success(`${election.title} has been successfully deleted.`)

    setLoading(false)
    onOpenChange(false)
    setConfirmText("")
  }

  if (!election) return null

  const hasVotes = election.totalVotes > 0
  const isActive = election.status === "Active"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] bg-background text-foreground border-border flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertTriangle className="h-5 w-5" />
            Delete Election
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            This action cannot be undone. This will permanently delete the election and all associated data.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-2 space-y-4">
          {/* Election Info */}
          <div className="p-4 bg-muted/50 border border-border rounded-lg">
            <h4 className="font-medium text-foreground">{election.title}</h4>
            <p className="text-sm text-muted-foreground mt-1">{election.description}</p>
            <div className="mt-3 space-y-1 text-sm">
              <p className="text-foreground">
                <span className="font-medium">Type:</span> {election.type}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Status:</span> {election.status}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Total Votes:</span> {election.totalVotes.toLocaleString()}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Candidates:</span> {election.totalCandidates}
              </p>
            </div>
          </div>

          {/* Warnings */}
          {isActive && (
            <Alert className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
              <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
              <AlertDescription className="text-red-800 dark:text-red-200">
                This election is currently active. Deleting it will immediately stop the voting process.
              </AlertDescription>
            </Alert>
          )}

          {hasVotes && (
            <Alert className="border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20">
              <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              <AlertDescription className="text-orange-800 dark:text-orange-200">
                This election has {election.totalVotes.toLocaleString()} votes that will be permanently lost.
              </AlertDescription>
            </Alert>
          )}

          <Alert className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
            <AlertDescription className="text-red-800 dark:text-red-200">
              <strong>This action is irreversible.</strong> All election data, votes, and results will be permanently
              deleted.
            </AlertDescription>
          </Alert>

          {/* Confirmation Input */}
          <div className="space-y-2">
            <Label htmlFor="confirm" className="text-foreground">
              Type <span className="font-mono font-bold">DELETE</span> to confirm:
            </Label>
            <Input
              id="confirm"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE here"
              className="font-mono bg-background text-foreground border-input placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <DialogFooter className="flex-shrink-0 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false)
              setConfirmText("")
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={loading || confirmText !== "DELETE"}
          >
            {loading ? "Deleting..." : "Delete Election"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
