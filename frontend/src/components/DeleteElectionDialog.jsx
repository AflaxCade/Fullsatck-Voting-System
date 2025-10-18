import { useState } from "react"
import { AlertTriangle } from "lucide-react"
import { format, parseISO, isBefore, isAfter } from "date-fns";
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
import axios from "axios";
import { getValidAccessToken } from "../utils/tokenHelper";


export default function DeleteElectionDialog({ open, onOpenChange, election, onElectionDeleted }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("")
  const apiUrl = import.meta.env.VITE_API_BASE_URL;

  const handleDelete = async () => {
    if (!election) return

    if (confirmText !== "DELETE") {
      toast.error("Please type 'DELETE' to confirm.")
      return
    }

    setIsDeleting(true)

    try {
      const tokens = await getValidAccessToken();
      if (!tokens?.access) {
        toast.error("Authentication error. Please log in again.");
        setIsDeleting(false);
        return;
      }

      await axios.delete(`${apiUrl}/api/elections/${election.id}/`, {
        headers: {
          Authorization: `JWT ${tokens.access}`,
        },
      });

      toast.success(`Election "${election.election_type}" deleted successfully.`);
      if (onElectionDeleted) onElectionDeleted();
    } catch (error) {
      console.error("Error deleting election:", error);
      toast.error(
        typeof error.response?.data === "string"
          ? error.response.data
          : error.response?.data?.detail ||
          Object.values(error.response?.data)?.[0]?.[0] ||
          "Failed to delete election. Please try again."
      );
    } finally {
      setIsDeleting(false)
      onOpenChange(false)
      setConfirmText("")
    }
  }

  if (!election) return null

  const totalVotes = election.candidates.reduce((acc, c) => acc + c.votes, 0);
  const hasVotes = totalVotes > 0;
  const isActive = election.is_active;

  function getElectionStatus(election) {
    const now = new Date();
    const start = parseISO(election.start_date);
    const end = parseISO(election.end_date);

    if (isAfter(start, now)) {
      return "Upcoming"   // hasn't started yet
    }
    if (isBefore(end, now)) {
      return "Ended"  // already ended
    }
    return "Active"       // between start and end
  }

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
            <h4 className="font-medium text-foreground">
              {election.election_type} Election{" "}
              {format(parseISO(election.start_date), "yyyy")}
            </h4>
            <div className="mt-3 space-y-1 text-sm">
              <p className="text-foreground">
                <span className="font-medium">Type:</span> {election.election_type}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Status:</span> {getElectionStatus(election)}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Total Votes:</span> {totalVotes.toLocaleString()}
              </p>
              <p className="text-foreground">
                <span className="font-medium">Candidates:</span> {election.candidates.length}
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
                This election has {totalVotes.toLocaleString()} votes that will be permanently lost.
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
            disabled={isDeleting || confirmText !== "DELETE"}
          >
            {isDeleting ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V4a4 4 0 00-4 4H4z"></path>
                </svg>
                Deleting Election...
              </>
            ) : (
              "Delete Election"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
