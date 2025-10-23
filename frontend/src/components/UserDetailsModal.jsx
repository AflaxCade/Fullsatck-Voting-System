import { Eye, Mail, Phone, Calendar, Shield, Home } from "lucide-react"
import { format } from "date-fns"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"


export default function UserDetailsModal({ open, onOpenChange, user }) {
  if (!user) return null

  // Combine first and last name, fallback to username
  const displayName = (user.first_name && user.last_name)
    ? `${user.first_name} ${user.last_name}`
    : user.username;

  const getStatusBadge = (isActive) => {
    return isActive ? (
      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Active</Badge>
    ) : (
      <Badge variant="secondary">Inactive</Badge>
    )
  }

  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return (
          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">Admin</Badge>
        )
      case "voter":
        return <Badge variant="outline">Voter</Badge>
      default:
        return <Badge variant="outline">{role}</Badge>
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-background text-foreground">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Eye className="h-5 w-5" />
            User Details
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Complete information about {displayName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* User Profile Header */}
          <Card className="bg-card text-card-foreground border-border">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user.profile_picture} alt={displayName} />
                  <AvatarFallback className="text-lg bg-primary/10 text-foreground">
                    {displayName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="text-2xl font-semibold text-foreground">{displayName}</h3>
                    {getStatusBadge(user.is_active)}
                  </div>
                  <div className="flex items-center gap-2">{getRoleBadge(user.role)}</div>
                  <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      <span className="text-foreground">{user.email}</span>
                    </div>
                    {user.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          <span className="text-foreground">{user.phone}</span>
                        </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Information */}
          <Card className="bg-card text-card-foreground border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-foreground">
                <Shield className="h-4 w-4" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-foreground">User ID:</span>
                  <span className="text-sm text-muted-foreground">#{user.user_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-foreground">Status:</span>
                  {getStatusBadge(user.is_active)}
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-foreground">Role:</span>
                  {getRoleBadge(user.role)}
                </div>
              </div>
              <Separator className="bg-border" />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center gap-1 text-foreground">
                    <Calendar className="h-3 w-3" />
                    Join Date:
                  </span>
                  <span className="text-sm text-muted-foreground">{format(new Date(user.date_joined), "MMM dd, yyyy")}</span>
                </div>
                 {user.address && (
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium flex items-center gap-1 text-foreground">
                            <Home className="h-3 w-3" />
                            Address:
                        </span>
                        <span className="text-sm text-muted-foreground">{user.address}</span>
                    </div>
                 )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}