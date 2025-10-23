import { useState } from "react";
import { Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import axios from "axios";
import { getValidAccessToken } from "../utils/tokenHelper";

export default function DeleteUserDialog({ open, onOpenChange, user, onUserDeleted }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const apiUrl = import.meta.env.VITE_API_BASE_URL;

  const handleDelete = async () => {
    if (!user) return;

    if (confirmText !== "DELETE") {
      toast.error("Please type 'DELETE' to confirm.");
      return;
    }

    setIsDeleting(true);

    try {
      const tokens = await getValidAccessToken();
      if (!tokens?.access) {
        toast.error("Authentication error. Please log in again.");
        setIsDeleting(false);
        return;
      }

      await axios.delete(`${apiUrl}/api/users/${user.user_id}/`, {
        headers: {
          Authorization: `JWT ${tokens.access}`,
        },
      });

      toast.success(`User "${user.username}" deleted successfully.`);
      if (onUserDeleted) onUserDeleted();
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error(
        typeof error.response?.data === "string"
          ? error.response.data
          : error.response?.data?.detail ||
          Object.values(error.response?.data)?.[0]?.[0] ||
          "Failed to delete user. Please try again."
      );
    } finally {
      setIsDeleting(false);
      onOpenChange(false);
      setConfirmText("");
    }
  };

  if (!user) return null;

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
                <strong className="text-foreground">Username:</strong> {user.username}
              </div>
              <div>
                <strong className="text-foreground">Email:</strong> {user.email}
              </div>
              <div>
                <strong className="text-foreground">Role:</strong> {user.role}
              </div>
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
              onOpenChange(false);
              setConfirmText("");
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
                Deleting User...
              </>
            ) : (
              "Delete User"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}