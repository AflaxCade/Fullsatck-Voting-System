import {Link, useNavigate} from "react-router"
import { Button } from "@/components/ui/button"
import { Home, ArrowLeft } from "lucide-react"
import useMeta from "../hooks/useMeta";

export default function NotFound() {
  const navigate = useNavigate()
  useMeta({
    title: "VoteApp | Not Found",
    description: "The page you’re looking for doesn’t exist.",
  });
  return (
    <main className="min-h-screen w-full bg-background text-foreground flex items-center justify-center p-6">
      <div className="max-w-xl w-full text-center space-y-6">
        <div className="flex flex-col items-center gap-4">
          <p className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground bg-muted/50">
            Error 404
          </p>
        </div>

        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Page not found</h1>
        <p className="text-muted-foreground">
          The page you’re looking for doesn’t exist or has been moved. Check the URL, or head back to the dashboard.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button asChild className="w-full sm:w-auto">
            <Link to="/">
              <Home className="mr-2 h-4 w-4" />
              Go to Dashboard
            </Link>
          </Button>
          <Button
            variant="outline"
            className="w-full sm:w-auto bg-transparent"
            onClick={() => {
              if (window.history.length > 1) {
                navigate(-1)
              } else {
                navigate("/")
              }
            }}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>

        <div className="pt-2">
          <p className="text-xs text-muted-foreground">
            If you believe this is a mistake, please contact your administrator.
          </p>
        </div>
      </div>
    </main>
  )
}
