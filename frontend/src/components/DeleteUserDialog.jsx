import { useState } from "react"
import { Trash2, AlertTriangle } from "lucide-react"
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

export default function DeleteUserDialog({ open, onOpenChange, user }) {
  const [isLoading, setIsLoading] = useState(false)
  const [confirmText, setConfirmText] = useState("")

  const handleDelete = async () => {
    if (confirmText !== "DELETE") {
      toast.error("Please type DELETE to confirm")
      return
    }

    setIsLoading(true)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast.success(`User ${user?.name} has been permanently deleted.`)

      onOpenChange(false)
      setConfirmText("")
    } catch (error) {
      toast.error("Failed to delete user. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-background text-foreground">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <Trash2 className="h-5 w-5" />
            Delete User
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            This action cannot be undone. This will permanently delete the user account.
          </DialogDescription>
        </DialogHeader>

        <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/50">
          <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
          <AlertDescription className="text-red-800 dark:text-red-200">
            <strong>Warning:</strong> Deleting this user will:
            <ul className="mt-2 list-disc list-inside space-y-1">
              <li>Permanently remove their account and profile</li>
              <li>Remove access to all elections and voting history</li>
              <li>Cannot be undone or recovered</li>
            </ul>
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="p-4 bg-muted/50 rounded-lg border border-border">
            <div className="font-medium text-foreground">User to be deleted:</div>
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
                <strong className="text-foreground">Votes Cast:</strong> {user.votesCount}
              </div>
              {user.electionsManaged > 0 && (
                <div>
                  <strong className="text-foreground">Elections Managed:</strong> {user.electionsManaged}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmText" className="text-foreground">
              Type <strong>DELETE</strong> to confirm:
            </Label>
            <Input
              id="confirmText"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE here"
              className="bg-background text-foreground border-input placeholder:text-muted-foreground"
            />
          </div>
        </div>

        <DialogFooter>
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
            disabled={isLoading || confirmText !== "DELETE"}
          >
            {isLoading ? "Deleting..." : "Delete User"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
