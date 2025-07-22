import { useState } from "react"
import { UserX, UserCheck, AlertTriangle } from "lucide-react"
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

export default function SuspendUserDialog({ open, onOpenChange, user, action }) {
  const [isLoading, setIsLoading] = useState(false)
  const [reason, setReason] = useState("")

  const handleAction = async () => {
    setIsLoading(true)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast.success(`${user?.name} has been ${action === "suspend" ? "suspended" : "activated"} successfully.`)

      onOpenChange(false)
      setReason("")
    } catch (error) {
      toast.error(`Failed to ${action} user. Please try again.`)
    } finally {
      setIsLoading(false)
    }
  }

  if (!user) return null

  const isSuspend = action === "suspend"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-background text-foreground">
        <DialogHeader>
          <DialogTitle
            className={`flex items-center gap-2 ${isSuspend ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}
          >
            {isSuspend ? <UserX className="h-5 w-5" /> : <UserCheck className="h-5 w-5" />}
            {isSuspend ? "Suspend User" : "Activate User"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {isSuspend
              ? "Suspend this user account to prevent access to the system."
              : "Activate this user account to restore access to the system."}
          </DialogDescription>
        </DialogHeader>

        {isSuspend && (
          <Alert className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/50">
            <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            <AlertDescription className="text-yellow-800 dark:text-yellow-200">
              <strong>Note:</strong> Suspending this user will:
              <ul className="mt-2 list-disc list-inside space-y-1">
                <li>Immediately revoke access to the system</li>
                <li>Prevent them from voting in elections</li>
                <li>Block login attempts</li>
                <li>Preserve their data for potential reactivation</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div className="p-4 bg-muted/50 rounded-lg border border-border">
            <div className="font-medium text-foreground">User:</div>
            <div className="text-sm text-muted-foreground mt-1 space-y-1">
              <div>
                <strong className="text-foreground">Name:</strong> {user.name}
              </div>
              <div>
                <strong className="text-foreground">Email:</strong> {user.email}
              </div>
              <div>
                <strong className="text-foreground">Role:</strong> {user.role}
              </div>
              <div>
                <strong className="text-foreground">Current Status:</strong> {user.status}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-foreground">
              Reason {isSuspend ? "(Required)" : "(Optional)"}:
            </Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                isSuspend ? "Please provide a reason for suspension..." : "Optional reason for activation..."
              }
              rows={3}
              required={isSuspend}
              className="bg-background text-foreground border-input placeholder:text-muted-foreground resize-none"
            />
          </div>
        </div>

        <DialogFooter>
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
            variant={isSuspend ? "destructive" : "default"}
            onClick={handleAction}
            disabled={isLoading || (isSuspend && !reason.trim())}
          >
            {isLoading ? `${isSuspend ? "Suspending" : "Activating"}...` : `${isSuspend ? "Suspend" : "Activate"} User`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
