import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";

export default function DeleteCandidateDialog({
  candidate,
  isOpen,
  onClose,
  onConfirm,
  isDeleting = false,
}) {
  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        const backdrops = document.querySelectorAll(
          "[data-radix-dialog-overlay]"
        );
        backdrops.forEach((backdrop) => backdrop.remove());

        document.body.style.overflow = "";
        document.body.style.pointerEvents = "";

        const focusTraps = document.querySelectorAll(
          "[data-radix-focus-guard]"
        );
        focusTraps.forEach((trap) => trap.remove());
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!candidate) return null;

  const handleClose = () => {
    document.body.style.overflow = "";
    document.body.style.pointerEvents = "";
    onClose();
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    onConfirm(candidate);
  };

  const getRoleColors = (type) => {
    switch (type) {
      case "President":
        return {
          badge: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
        }
      case "Vice President":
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
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <AlertDialogTitle className="text-lg font-semibold">
                Delete Candidate
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-muted-foreground">
                This action cannot be undone.
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>

        <div className="py-4">
          <div className="rounded-lg border p-4 bg-muted/30">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={candidate.photo || "/placeholder.svg"}
                  alt={candidate.name}
                />
                <AvatarFallback>
                  {candidate.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="font-semibold">{candidate.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Running for {candidate.role_display}
                </p>
                <div className="flex gap-2 mt-2">
                  <Badge
                    variant="outline"
                    className={`text-xs ${getRoleColors(
                      candidate.role_display
                    ).badge}`}
                  >
                    {candidate.role_display}
                  </Badge>
                  <Badge
                    className={`text-xs ${candidate.is_active
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                      }`}
                  >
                    {candidate.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">
                  {candidate.votes.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">votes</p>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {candidate.name}
              </span>
              ?
            </p>
            <div className="rounded-md bg-yellow-50 dark:bg-yellow-900/20 p-3 border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-yellow-800 dark:text-yellow-200">
                    Warning:
                  </p>
                  <ul className="mt-1 text-yellow-700 dark:text-yellow-300 space-y-1">
                    <li>• All candidate data will be permanently removed</li>
                    <li>• Vote history and statistics will be affected</li>
                    <li>• This action cannot be undone</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting} onClick={handleClose}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            {isDeleting ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V4a4 4 0 00-4 4H4z"></path>
                </svg>
                Deleting Candidate...
              </>
            ) : (
              "Delete Candidate"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
